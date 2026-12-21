import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectAccordionItemState,
  NgpAccordion,
  NgpAccordionContent,
  NgpAccordionItem,
  NgpAccordionTrigger,
  provideAccordionConfig,
} from 'ng-primitives/accordion';

import { RubyAnimateHeight } from '../effects/animate-height';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { RubyHoverZone } from '../foundations/interactions/hover-zone';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubySpring } from '../foundations/motion/spring';
import { isNonZero, nonZeroOr } from '../foundations/numeric';
import { RubyShapeAnimator } from '../foundations/shape/animator';
import { groupShape } from '../foundations/shape/joins';
import { rectShape } from '../foundations/shape/kinds';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { type RubyIconData } from '../icons/format';
import { RubyIcon } from '../icons/icon';
import { rubyChevronDown } from '../icons/icons';

/**
 * - `stack`: −1 cards. The open item breaks away with a gap; closed runs fuse into one card. Default.
 * - `tray`: a −1 well of flat rows. The open item sinks into a deeper card inside the well.
 */
export type RubyAccordionLook = 'stack' | 'tray';

/**
 * - `start`: the body starts at the row's left edge, under the icon when there is one. Default.
 * - `title`: the body lines up with the title text, indented past the icon.
 */
export type RubyAccordionBodyAlign = 'start' | 'title';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// A swap between neighbours keeps the gap open as their progress crosses over.
function splitShare(a: number, b: number): number {
  return clamp01(a + b);
}

/**
 * A stack of items where one (`type="single"`, the default) or several (`type="multiple"`) are
 * open. One spring per item drives its height, the gaps around it and (through the `group` shape
 * kind) the corners of every card it touches. Behaviour, keyboard and ARIA come from the
 * ng-primitives accordion; `type`, `value`, `collapsible` (default true) and `disabled` are its
 * inputs.
 *
 *   <ruby-accordion look="stack" [(value)]="open">
 *     <ruby-accordion-item value="pay" title="Payments" [icon]="rubyCreditCard">
 *       Cards, invoices and refunds.
 *     </ruby-accordion-item>
 *   </ruby-accordion>
 *
 * At rest CSS holds the layout, so resizing and Instant need no script; while a spring runs, every
 * frame writes the item styles, then the stack's shape redraws in the same batched frame.
 */
@Component({
  selector: 'ruby-accordion',
  imports: [RubyShape, RubyLayer, RubyHoverZone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './accordion.scss',
  hostDirectives: [
    {
      directive: NgpAccordion,
      inputs: [
        'ngpAccordionType: type',
        'ngpAccordionValue: value',
        'ngpAccordionCollapsible: collapsible',
        'ngpAccordionDisabled: disabled',
      ],
      outputs: ['ngpAccordionValueChange: valueChange'],
    },
  ],
  providers: [provideAccordionConfig({ collapsible: true })],
  host: {
    class: 'ruby-accordion',
    '[attr.data-look]': 'look()',
    '[attr.data-body-align]': 'bodyAlign()',
  },
  template: `
    <div
      #stack
      class="ruby-accordion-stack"
      [rubyShape]="look() === 'tray' ? rect : group"
      [rubyShapeTargets]="parts()"
      rubyLayer="-1"
      rubyHoverZone=".ruby-accordion-trigger"
    >
      <ng-content />
    </div>
  `,
})
export class RubyAccordion {
  readonly look = input<RubyAccordionLook>('stack');
  /** Where the body text starts: the row's left edge, or in line with the title. */
  readonly bodyAlign = input<RubyAccordionBodyAlign>('start');

  protected readonly group = groupShape;
  protected readonly rect = rectShape;
  private readonly items = contentChildren(RubyAccordionItem);
  protected readonly parts = computed(() =>
    this.look() === 'tray' ? [] : this.items().map((item) => item.host),
  );
  private readonly stack = viewChild.required<unknown, ElementRef<HTMLElement>>('stack', {
    read: ElementRef,
  });
  private readonly shape = viewChild.required('stack', { read: RubyShape });
  private readonly motion = inject(RubyMotion);
  private readonly animator = inject(RubyShapeAnimator);
  private driving = false;
  private stop: (() => void) | null = null;
  private gap = 0;

  constructor() {
    let ready = false;
    afterNextRender(() => (ready = true));
    effect(() => {
      const items = this.items();
      const open = items.map((item) => item.open());
      untracked(() => this.retarget(items, open, ready));
    });
    inject(DestroyRef).onDestroy(() => this.stop?.());
  }

  /** Points every spring at its item's state and starts the frame loop if anything moves. */
  private retarget(
    items: readonly RubyAccordionItem[],
    open: readonly boolean[],
    animate: boolean,
  ): void {
    const now = performance.now();
    const duration = animate ? this.motion.ms(RUBY_DURATION.morph) : 0;
    const moved = items.filter((item, i) => item.springTo(open[i] ? 1 : 0, duration, now));
    if (moved.length === 0 || !isNonZero(duration)) {
      return;
    }
    this.gap = nonZeroOr(
      parseFloat(getComputedStyle(this.stack().nativeElement).getPropertyValue('--split-gap')),
      0,
    );
    if (this.driving) {
      return;
    }
    this.driving = true;
    this.stop = this.animator.drive(
      (t) => this.frame(t),
      () => [this.shape(), ...this.items().flatMap((item) => item.card() ?? [])],
    );
  }

  /** One frame: write every item's styles from its spring. Settled, CSS takes over again. */
  private frame(now: number): boolean {
    const items = this.items();
    if (items.every((item) => item.spring.settled(now))) {
      items.forEach((item) => item.rest());
      this.driving = false;
      return false;
    }
    const p = items.map((item) => item.spring.at(now));
    items.forEach((item, i) => item.paint(p[i], i > 0 ? this.gap * splitShare(p[i - 1], p[i]) : 0));
    return true;
  }
}

@Directive({ selector: 'ng-template[rubyAccordionTitle]' })
export class RubyAccordionTitle {
  readonly template = inject(TemplateRef<unknown>);
}

@Directive({ selector: 'ng-template[rubyAccordionBody]' })
export class RubyAccordionBody {
  readonly template = inject(TemplateRef<unknown>);
}

/** One accordion item: a title row with an optional leading icon, and a body that springs open. */
@Component({
  selector: 'ruby-accordion-item',
  imports: [
    NgTemplateOutlet,
    NgpAccordionTrigger,
    NgpAccordionContent,
    RubyAnimateHeight,
    RubyIcon,
    RubyShape,
    RubyLayer,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    {
      directive: NgpAccordionItem,
      inputs: ['ngpAccordionItemValue: value', 'ngpAccordionItemDisabled: disabled'],
    },
  ],
  host: { class: 'ruby-accordion-item' },
  template: `
    @if (look() === 'tray') {
      <div
        #card
        class="ruby-accordion-card"
        rubyShape
        rubyLayer="-1"
      ></div>
    }
    <div
      class="ruby-accordion-head"
      role="heading"
      [attr.aria-level]="level()"
    >
      <button
        class="ruby-accordion-trigger"
        ngpAccordionTrigger
        rubyShape
      >
        @if (icon(); as icon) {
          <ruby-icon
            class="ruby-accordion-lead"
            [icon]="icon"
          />
        }
        <span class="ruby-accordion-title">
          @if (heading(); as heading) {
            <ng-container *ngTemplateOutlet="heading.template" />
          } @else {
            {{ title() }}
          }
        </span>
        <ruby-icon
          #chevron
          class="ruby-accordion-chevron"
          [icon]="down"
        />
      </button>
    </div>
    <div
      #content
      class="ruby-accordion-content"
      ngpAccordionContent
    >
      <div
        #body
        class="ruby-accordion-body"
      >
        <div rubyAnimateHeight><ng-content /></div>
        @if ((keepMounted() || open() || closing()) && bodyTemplate(); as content) {
          <div rubyAnimateHeight>
            <ng-container [ngTemplateOutlet]="content.template" />
          </div>
        }
      </div>
    </div>
  `,
})
export class RubyAccordionItem {
  readonly title = input('');
  /** Keep a rubyAccordionBody template alive while the item is closed. */
  readonly keepMounted = input(injectRubyDefaults('accordion').keepMounted ?? true, {
    transform: booleanAttribute,
  });
  protected readonly bodyTemplate = contentChild(RubyAccordionBody, { descendants: false });
  protected readonly closing = signal(false);
  protected readonly heading = contentChild(RubyAccordionTitle, { descendants: false });
  readonly icon = input<RubyIconData>();
  /** Heading level of the title row (WAI-ARIA accordion pattern). */
  readonly level = input(3);

  readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly accordion = inject(RubyAccordion);
  private readonly state = injectAccordionItemState();
  readonly open = computed(() => this.state().open());
  /** 0 closed, 1 open. */
  readonly spring = new RubySpring(0);
  /** The sunken card behind the open item in the tray look (selection is never raised). */
  readonly card = viewChild('card', { read: RubyShape });
  private readonly cardEl = viewChild<unknown, ElementRef<HTMLElement>>('card', {
    read: ElementRef,
  });

  protected readonly look = this.accordion.look;
  protected readonly down = rubyChevronDown;
  private readonly content = viewChild.required<unknown, ElementRef<HTMLElement>>('content', {
    read: ElementRef,
  });
  private readonly body = viewChild.required<unknown, ElementRef<HTMLElement>>('body', {
    read: ElementRef,
  });
  private readonly chevronEl = viewChild.required<unknown, ElementRef<HTMLElement>>('chevron', {
    read: ElementRef,
  });
  /** The body's natural height, kept by the shared ResizeObserver so frames never read layout. */
  private natural = 0;

  constructor() {
    // The first delivery, before the first paint, brings the size the body was born with.
    let body: HTMLElement | undefined;
    afterNextRender({
      write: () => rubySizes.observe((body = this.body().nativeElement), this.measured),
    });
    inject(DestroyRef).onDestroy(() => body && rubySizes.unobserve(body, this.measured));
  }
  private readonly measured: RubyMeasure = (entries) => {
    const entry: Partial<ResizeObserverEntry> | undefined = entries.at(0);
    const size = entry?.borderBoxSize?.[0]?.blockSize ?? entry?.contentRect?.height;
    if (size !== undefined && Boolean(size)) {
      this.natural = size;
    }
  };

  /** Retargets the spring; returns whether the target changed. */
  springTo(target: number, duration: number, now: number): boolean {
    if (this.spring.target === target) {
      return false;
    }
    this.closing.set(!isNonZero(target) && duration > 0);
    this.spring.to(target, duration, now);
    return true;
  }

  /** Writes one frame: the gap above, the body height and its blur-in, the chevron and the card. */
  paint(p: number, gap: number): void {
    const shown = clamp01(p);
    this.host.style.marginTop = `${gap.toFixed(2)}px`;
    this.content().nativeElement.style.height = `${(Math.max(0, p) * this.natural).toFixed(2)}px`;
    const body = this.body().nativeElement.style;
    body.opacity = clamp01(p * 1.5 - 0.35).toFixed(3);
    body.filter = shown < 1 ? `blur(${((1 - shown) * 1.2).toFixed(2)}px)` : 'none';
    this.chevronEl().nativeElement.style.rotate = `${(p * 180).toFixed(1)}deg`;
    const card = this.cardEl()?.nativeElement.style;
    if (card) {
      card.opacity = shown.toFixed(3);
      card.transform = `scale(${(0.96 + 0.04 * p).toFixed(4)})`;
    }
  }

  /** Clears the frame styles; the CSS resting state matches the spring's end. */
  rest(): void {
    this.closing.set(false);
    this.host.style.removeProperty('margin-top');
    this.content().nativeElement.style.removeProperty('height');
    const body = this.body().nativeElement.style;
    body.removeProperty('opacity');
    body.removeProperty('filter');
    this.chevronEl().nativeElement.style.removeProperty('rotate');
    const card = this.cardEl()?.nativeElement.style;
    card?.removeProperty('opacity');
    card?.removeProperty('transform');
  }
}

export const RubyAccordionImports = [
  RubyAccordion,
  RubyAccordionItem,
  RubyAccordionTitle,
  RubyAccordionBody,
] as const;
