import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injectable,
  input,
  output,
  signal,
  type TemplateRef,
  viewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectDialogRef,
  NgpDialog,
  type NgpDialogConfig,
  type NgpDialogContext,
  NgpDialogDescription,
  NgpDialogManager,
  NgpDialogOverlay,
  type NgpDialogRef,
  NgpDialogTitle,
} from 'ng-primitives/dialog';
import { dismissGuardAttribute, type NgpDismissGuard } from 'ng-primitives/portal';
import { uniqueId } from 'ng-primitives/utils';

import { RubyHotkeys, RubyHotkeyScope } from './hotkeys';
import { cancelAnimations } from '../foundations/dom';
import { RUBY_EASE } from '../foundations/motion/easing';
import { commitRunning, originFrom } from '../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { RubyScrollFade } from '../layout/scroll-fade';

export interface RubyDialogOptions<T> extends Pick<
  NgpDialogConfig<T>,
  'closeOnEscape' | 'closeOnOutsideClick' | 'viewContainerRef'
> {
  origin?: HTMLElement;
  data?: T;
}

/** Opens a dialog or drawer template and returns its close handle and result stream. */
@Injectable({ providedIn: 'root' })
export class RubyDialogs {
  private readonly manager = inject(NgpDialogManager);
  private readonly scroll = inject(ScrollStrategyOptions);

  open<T = unknown, R = unknown>(
    template: TemplateRef<NgpDialogContext<T, R>>,
    options: RubyDialogOptions<T> = {},
  ): NgpDialogRef<T, R> {
    const { origin, data, ...config } = options;
    return this.manager.open<T, R>(template, {
      ...config,
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- NgpDialogManager requires data even when a template has no context.
      data: data as T,
      triggerElement: origin,
      scrollStrategy: this.scroll.block(),
    });
  }
}

/**
 * Opens a dialog (or drawer) template from this element. Focus trap, Escape, focus return and
 * outside clicks come from ng-primitives; page scroll is locked with the CDK block strategy, which
 * keeps the scrollbar so nothing shifts.
 *
 *   <button [rubyDialogTrigger]="confirm">Delete</button>
 *   <ng-template #confirm let-close="close"><ruby-dialog>…</ruby-dialog></ng-template>
 */
@Directive({
  selector: '[rubyDialogTrigger]',
  exportAs: 'rubyDialogTrigger',
  host: {
    'aria-haspopup': 'dialog',
    '[attr.aria-expanded]': 'open()',
    '[attr.data-ruby-open]': 'open() ? "" : null',
    '(click)': 'show()',
  },
})
export class RubyDialogTrigger<R = unknown> {
  readonly template = input.required<TemplateRef<NgpDialogContext>>({ alias: 'rubyDialogTrigger' });
  /** Close on a click outside the panel. Turn it off for alert dialogs. */
  readonly closeOnOutsideClick = input(true, {
    alias: 'rubyDialogTriggerCloseOnOutsideClick',
    transform: booleanAttribute,
  });
  readonly closeOnEscape = input<
    NgpDismissGuard<KeyboardEvent>,
    NgpDismissGuard<KeyboardEvent> | string
  >(true, {
    alias: 'rubyDialogTriggerCloseOnEscape',
    transform: dismissGuardAttribute<KeyboardEvent>,
  });
  readonly opened = output<void>({ alias: 'rubyDialogTriggerOpened' });
  /** Emits the result the dialog closed with. */
  readonly closed = output<R | undefined>({ alias: 'rubyDialogTriggerClosed' });

  protected readonly open = signal(false);
  private readonly dialogs = inject(RubyDialogs);
  private readonly vcr = inject(ViewContainerRef);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  show(): void {
    if (this.open()) {
      return;
    }
    const ref = this.dialogs.open(this.template(), {
      viewContainerRef: this.vcr,
      origin: this.host,
      closeOnEscape: this.closeOnEscape(),
      closeOnOutsideClick: this.closeOnOutsideClick(),
    });
    this.open.set(true);
    this.opened.emit();
    ref.afterClosed.subscribe((result) => {
      this.open.set(false);
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- TemplateRef erases the close result type supplied by the trigger.
      this.closed.emit(result as R | undefined);
    });
  }
}

/**
 * A modal panel on layer +1 with 20px corners over a blurred backdrop. Content taller than the screen
 * scrolls inside it while the actions stay in view. It grows out of the
 * trigger's box on the spring and its content fades in once it has room; it shrinks back toward
 * the trigger as it closes.
 *
 *   <ruby-dialog>
 *     <h2 rubyDialogTitle>Rename</h2>
 *     <p rubyDialogDescription>…</p>
 *     <footer rubyDialogActions>…</footer>
 *   </ruby-dialog>
 *
 * For a confirmation, set `role="alertdialog"` and `tone="danger"`, and open it with
 * `rubyDialogTriggerCloseOnOutsideClick="false"`.
 *
 * The host is the dialog itself (ng-primitives `ngpDialog`), so the title and description inside
 * can find it. The backdrop is a sibling element the component adds next to it.
 */
@Component({
  selector: 'ruby-dialog',
  imports: [NgpDialogOverlay, RubyShape, RubyLayer, RubyScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpDialog, inputs: ['ngpDialogRole: role'] }],
  host: {
    class: 'ruby-dialog',
    '[attr.data-tone]': 'tone()',
  },
  template: `
    <div
      #scrim
      ngpDialogOverlay
      class="ruby-dialog-scrim"
      aria-hidden="true"
    ></div>
    <div
      class="ruby-dialog-surface"
      rubyShape
      rubyLayer="1"
    >
      <div
        class="ruby-dialog-body"
        rubyScrollFade="y"
        ><ng-content
      /></div>
      <ng-content select="[rubyDialogActions]" />
    </div>
  `,
  styleUrl: './dialog.scss',
})
export class RubyDialog {
  readonly tone = input<'neutral' | 'danger'>('neutral');

  private readonly ref = injectDialogRef();
  private readonly scrim = viewChild.required<ElementRef<HTMLElement>>('scrim');
  private readonly speed = inject(RubyMotion);
  /** The morph and its content fades while they run. */
  private morphing: Animation[] = [];

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    if (!inject(RubyHotkeyScope, { self: true, optional: true })) {
      const leave = inject(RubyHotkeys).enter(uniqueId('ruby-dialog'));
      destroyRef.onDestroy(leave);
    }
    if (!host.ownerDocument.defaultView?.MutationObserver) {
      return;
    }

    afterNextRender(() => {
      // Keep the backdrop outside the panel's transform as it grows from the trigger.
      const scrim = this.scrim().nativeElement;
      host.before(scrim);
      const exit = new MutationObserver(() => {
        if (host.hasAttribute('data-exit')) {
          this.handOver(host);
        }
      });
      exit.observe(host, { attributes: true, attributeFilter: ['data-exit'] });
      destroyRef.onDestroy(() => {
        exit.disconnect();
        cancelAnimations(this.morphing);
        scrim.remove();
      });
      const trigger = this.ref.config.triggerElement;
      if (trigger?.isConnected !== true) {
        return;
      }
      originFrom(trigger, host);
      this.morph(trigger, host);
    });
  }

  /** Close with an optional result. */
  close(result?: unknown): void {
    this.ref.close(result).catch((error: unknown) => reportError(error));
  }

  /** Grows the panel out of the trigger's box with the spring; the content fades in late. The exit reverses it. */
  private morph(trigger: HTMLElement, panel: HTMLElement): void {
    if (this.speed.instant()) {
      return;
    }
    const t = trigger.getBoundingClientRect();
    // The layout box, not the bounding box: the CSS entrance has already scaled the panel down.
    const p = {
      left: panel.offsetLeft,
      top: panel.offsetTop,
      width: panel.offsetWidth,
      height: panel.offsetHeight,
    };
    const duration = this.speed.ms(RUBY_DURATION.morph);
    const inTrigger = `translate(${t.left - p.left}px, ${t.top - p.top}px) scale(${t.width / p.width}, ${t.height / p.height})`;
    panel.style.setProperty('transform-origin', '0 0');
    panel.style.setProperty('--dialog-exit', inTrigger);
    const grow = panel.animate(
      [
        { transform: inTrigger, opacity: 0.6 },
        { transform: 'none', opacity: 1 },
      ],
      { duration, easing: this.speed.spring },
    );
    const content = [...(panel.firstElementChild?.children ?? [])].filter(
      (el) => !(el instanceof SVGElement),
    );
    // A delay, not a held keyframe: easing the whole effect would pull the hold forward and show
    // the text while the panel is still squashed.
    const fades = content.map((el) =>
      el.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: duration * 0.65,
        delay: duration * 0.35,
        easing: RUBY_EASE.out,
        fill: 'backwards',
      }),
    );
    this.morphing = [grow, ...fades];
  }

  /**
   * A close during the morph. The CSS exit transitions started from the panel's resting style,
   * hidden under the morph, so dropping the morph would jump. They start from where the morph got
   * to instead, and the panel shrinks back from there. ng-primitives already waits for these
   * transitions, so they are retargeted in place, not replaced.
   */
  private handOver(panel: HTMLElement): void {
    const live = this.morphing.filter((a) => a.playState === 'running');
    this.morphing = [];
    if (live.length === 0) {
      return;
    }
    const now = getComputedStyle(panel);
    for (const t of panel.getAnimations()) {
      if (!(t instanceof CSSTransition) || !(t.effect instanceof KeyframeEffect)) {
        continue;
      }
      const prop = t.transitionProperty;
      if (prop !== 'transform' && prop !== 'opacity') {
        continue;
      }
      const [from, to] = t.effect.getKeyframes();
      t.effect.setKeyframes([{ ...from, [prop]: now[prop] }, to]);
    }
    // Content keeps the opacity it reached; the panel fades it out with itself.
    live.forEach((a) => {
      if (!a.effect || !('target' in a.effect) || a.effect.target !== panel) {
        commitRunning(a);
      }
      a.cancel();
    });
  }
}

/** The dialog's title; labels the dialog. */
@Directive({
  selector: '[rubyDialogTitle]',
  hostDirectives: [NgpDialogTitle],
  host: { class: 'ruby-dialog-title' },
})
export class RubyDialogTitle {}

/** The dialog's description; describes the dialog. */
@Directive({
  selector: '[rubyDialogDescription]',
  hostDirectives: [NgpDialogDescription],
  host: { class: 'ruby-dialog-description' },
})
export class RubyDialogDescription {}

/** The action row. The primary action goes last, on the right. */
@Directive({ selector: '[rubyDialogActions]', host: { class: 'ruby-dialog-actions' } })
export class RubyDialogActions {}

/** Closes the enclosing dialog or drawer on click, with an optional result. */
@Directive({ selector: '[rubyDialogClose]', host: { '(click)': 'close()' } })
export class RubyDialogClose {
  readonly result = input<unknown>(undefined, { alias: 'rubyDialogClose' });
  private readonly ref = injectDialogRef();

  protected close(): void {
    this.ref.close(this.result()).catch((error: unknown) => reportError(error));
  }
}

export const RubyDialogImports = [
  RubyDialogTrigger,
  RubyDialog,
  RubyDialogTitle,
  RubyDialogDescription,
  RubyDialogActions,
  RubyDialogClose,
] as const;
