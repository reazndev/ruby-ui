import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import {
  NgpAccordion,
  NgpAccordionContent,
  NgpAccordionItem,
  NgpAccordionTrigger,
  injectAccordionItemState,
  provideAccordionConfig,
} from 'ng-primitives/accordion';
import { RuHoverZone } from '../foundations/interactions/hover-zone';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RU_BOUNCE, RuSpring } from '../foundations/motion/spring';
import { RuShapeAnimator } from '../foundations/shape/animator';
import { groupShape } from '../foundations/shape/joins';
import { rectShape } from '../foundations/shape/kinds';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuIconData } from '../icons/format';
import { RuIcon } from '../icons/icon';
import { ruChevronDown, ruMinus } from '../icons/icons';

/**
 * - `stack`: +1 cards. The open item breaks away with a gap; closed runs fuse into one card. Default.
 * - `tray`: a −1 well of flat rows. The open item rises into a +1 card inside the well.
 * - `compact`: dense settings rows with icon chips and a tighter split; the chevron morphs to a minus.
 */
export type RuAccordionLook = 'stack' | 'tray' | 'compact';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The gap between two neighbours as a share of `--split-gap`, from their open springs a and b.
 * Either one open makes the full gap; an adjacent swap keeps it full instead of dipping; overshoot
 * widens it and a closing spring's undershoot squashes the pair together, which is the bounce.
 */
function splitShare(a: number, b: number): number {
  const apart = Math.max(a, b, Math.min(1, Math.max(0, a) + Math.max(0, b)));
  return apart + Math.min(a, b, 0);
}

/**
 * A stack of items where one (`type="single"`, the default) or several (`type="multiple"`) are
 * open. One spring per item drives its height, the gaps around it and (through the `group` shape
 * kind) the corners of every card it touches. Behaviour, keyboard and ARIA come from the
 * ng-primitives accordion; `type`, `value`, `collapsible` (default true) and `disabled` are its
 * inputs.
 *
 *   <ru-accordion look="stack" [(value)]="open">
 *     <ru-accordion-item value="pay" title="Payments" [icon]="ruCreditCard">
 *       Cards, invoices and refunds.
 *     </ru-accordion-item>
 *   </ru-accordion>
 *
 * At rest CSS holds the layout, so resizing and Instant need no script; while a spring runs, every
 * frame writes the item styles, then the stack's shape redraws in the same batched frame.
 */
@Component({
  selector: 'ru-accordion',
  imports: [RuShape, RuLayer, RuHoverZone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './accordion.scss',
  hostDirectives: [
    {
      directive: NgpAccordion,
      inputs: ['ngpAccordionType: type', 'ngpAccordionValue: value', 'ngpAccordionCollapsible: collapsible', 'ngpAccordionDisabled: disabled'],
      outputs: ['ngpAccordionValueChange: valueChange'],
    },
  ],
  providers: [provideAccordionConfig({ collapsible: true })],
  host: { class: 'ru-accordion', '[attr.data-look]': 'look()' },
  template: `
    <div
      #stack
      class="ru-accordion-stack"
      [ruShape]="look() === 'tray' ? rect : group"
      [ruShapeTargets]="parts()"
      [ruLayer]="look() === 'tray' ? -1 : 1"
      ruHoverZone=".ru-accordion-trigger"
    >
      <ng-content />
    </div>
  `,
})
export class RuAccordion {
  readonly look = input<RuAccordionLook>('stack');

  protected readonly group = groupShape;
  protected readonly rect = rectShape;
  private readonly items = contentChildren(RuAccordionItem);
  protected readonly parts = computed(() => (this.look() === 'tray' ? [] : this.items().map((item) => item.host)));
  private readonly stack = viewChild.required('stack', { read: ElementRef<HTMLElement> });
  private readonly shape = viewChild.required('stack', { read: RuShape });
  private readonly motion = inject(RuMotion);
  private readonly animator = inject(RuShapeAnimator);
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
  private retarget(items: readonly RuAccordionItem[], open: readonly boolean[], animate: boolean): void {
    const now = performance.now();
    const duration = animate ? this.motion.ms(RU_DURATION.morph) : 0;
    const moved = items.filter((item, i) => item.springTo(open[i] ? 1 : 0, duration, now));
    if (!moved.length || !duration) return;
    this.gap = parseFloat(getComputedStyle(this.stack().nativeElement).getPropertyValue('--split-gap')) || 0;
    if (this.driving) return;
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
    items.forEach((item, i) => item.paint(p[i], i ? this.gap * splitShare(p[i - 1], p[i]) : 0));
    return true;
  }
}

/** One accordion item: a title row with an optional leading icon, and a body that springs open. */
@Component({
  selector: 'ru-accordion-item',
  imports: [NgpAccordionTrigger, NgpAccordionContent, RuIcon, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpAccordionItem, inputs: ['ngpAccordionItemValue: value', 'ngpAccordionItemDisabled: disabled'] }],
  host: { class: 'ru-accordion-item' },
  template: `
    @if (look() === 'tray') {
      <div #card class="ru-accordion-card" ruShape ruLayer="1"></div>
    }
    <div class="ru-accordion-head" role="heading" [attr.aria-level]="level()">
      <button class="ru-accordion-trigger" ngpAccordionTrigger ruShape>
        @if (icon(); as icon) {
          <ru-icon class="ru-accordion-lead" [icon]="icon" [badge]="look() === 'compact'" />
        }
        <span class="ru-accordion-title">{{ title() }}</span>
        <ru-icon #chevron class="ru-accordion-chevron" [icon]="look() === 'compact' && open() ? minus : down" morph="spring" />
      </button>
    </div>
    <div #content class="ru-accordion-content" ngpAccordionContent>
      <div #body class="ru-accordion-body"><ng-content /></div>
    </div>
  `,
})
export class RuAccordionItem {
  readonly title = input.required<string>();
  readonly icon = input<RuIconData>();
  /** Heading level of the title row (WAI-ARIA accordion pattern). */
  readonly level = input(3);

  readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly accordion = inject(RuAccordion);
  private readonly state = injectAccordionItemState();
  readonly open = computed(() => this.state().open());
  /** 0 closed, 1 open; overshoots on the bouncy spring. */
  readonly spring = new RuSpring(0, RU_BOUNCE.bouncy);
  /** The raised card behind the open item in the tray look. */
  readonly card = viewChild('card', { read: RuShape });
  private readonly cardEl = viewChild('card', { read: ElementRef<HTMLElement> });

  protected readonly look = this.accordion.look;
  protected readonly down = ruChevronDown;
  protected readonly minus = ruMinus;
  private readonly content = viewChild.required('content', { read: ElementRef<HTMLElement> });
  private readonly body = viewChild.required('body', { read: ElementRef<HTMLElement> });
  private readonly chevronEl = viewChild.required('chevron', { read: ElementRef<HTMLElement> });
  /** The body's natural height, kept by a ResizeObserver so frames never read layout. */
  private natural = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const body = this.body().nativeElement;
      this.natural = body.offsetHeight;
      const observer = new ResizeObserver(([entry]) => {
        const size = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
        if (size) this.natural = size;
      });
      observer.observe(body);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** Retargets the spring; returns whether the target changed. */
  springTo(target: number, duration: number, now: number): boolean {
    if (this.spring.target === target) return false;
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
    if (this.look() !== 'compact') this.chevronEl().nativeElement.style.rotate = `${(p * 180).toFixed(1)}deg`;
    const card = this.cardEl()?.nativeElement.style;
    if (card) {
      card.opacity = shown.toFixed(3);
      card.transform = `scale(${(0.96 + 0.04 * p).toFixed(4)})`;
    }
  }

  /** Clears the frame styles; the CSS resting state matches the spring's end. */
  rest(): void {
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

export const RU_ACCORDION = [RuAccordion, RuAccordionItem] as const;
