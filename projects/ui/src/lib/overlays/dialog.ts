import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {
  NgpDialog,
  NgpDialogContext,
  NgpDialogDescription,
  NgpDialogManager,
  NgpDialogTitle,
  injectDialogRef,
} from 'ng-primitives/dialog';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { commitRunning, originFrom } from '../foundations/motion/effects';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuScrollFade } from '../layout/scroll-fade';

/**
 * Opens a dialog (or drawer) template from this element. Focus trap, Escape, focus return and
 * outside clicks come from ng-primitives; page scroll is locked with the CDK block strategy, which
 * keeps the scrollbar so nothing shifts.
 *
 *   <button [ruDialogTrigger]="confirm">Delete</button>
 *   <ng-template #confirm let-close="close"><ru-dialog>…</ru-dialog></ng-template>
 */
@Directive({
  selector: '[ruDialogTrigger]',
  exportAs: 'ruDialogTrigger',
  host: {
    'aria-haspopup': 'dialog',
    '[attr.aria-expanded]': 'open()',
    '[attr.data-ru-open]': 'open() ? "" : null',
    '(click)': 'show()',
  },
})
export class RuDialogTrigger<R = unknown> {
  readonly template = input.required<TemplateRef<NgpDialogContext>>({ alias: 'ruDialogTrigger' });
  /** Close on a click outside the panel. Turn it off for alert dialogs. */
  readonly closeOnOutsideClick = input(true, { alias: 'ruDialogTriggerCloseOnOutsideClick', transform: booleanAttribute });
  /** Emits the result the dialog closed with. */
  readonly closed = output<R | undefined>({ alias: 'ruDialogTriggerClosed' });

  protected readonly open = signal(false);
  private readonly manager = inject(NgpDialogManager);
  private readonly scroll = inject(ScrollStrategyOptions);
  private readonly vcr = inject(ViewContainerRef);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  show(): void {
    if (this.open()) return;
    const ref = this.manager.open(this.template(), {
      viewContainerRef: this.vcr,
      triggerElement: this.host,
      scrollStrategy: this.scroll.block(),
      closeOnOutsideClick: this.closeOnOutsideClick(),
    });
    this.open.set(true);
    ref.afterClosed.subscribe((result) => {
      this.open.set(false);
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
 *   <ru-dialog>
 *     <h2 ruDialogTitle>Rename</h2>
 *     <p ruDialogDescription>…</p>
 *     <footer ruDialogActions>…</footer>
 *   </ru-dialog>
 *
 * For a confirmation, set `role="alertdialog"` and `tone="danger"`, and open it with
 * `ruDialogTriggerCloseOnOutsideClick="false"`.
 *
 * The host is the dialog itself (ng-primitives `ngpDialog`), so the title and description inside
 * can find it. The backdrop is a sibling element the component adds next to it.
 */
@Component({
  selector: 'ru-dialog',
  imports: [RuShape, RuLayer, RuScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpDialog, inputs: ['ngpDialogRole: role'] }],
  host: {
    class: 'ru-dialog',
    '[attr.data-tone]': 'tone()',
  },
  template: `
    <div class="ru-dialog-surface" ruShape ruLayer="1">
      <div class="ru-dialog-body" ruScrollFade="y"><ng-content /></div>
      <ng-content select="[ruDialogActions]" />
    </div>
  `,
  styleUrl: './dialog.scss',
})
export class RuDialog {
  readonly tone = input<'neutral' | 'danger'>('neutral');

  private readonly ref = injectDialogRef();
  private readonly speed = inject(RuMotion);
  /** The morph and its content fades while they run. */
  private morphing: Animation[] = [];

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const scrim = host.ownerDocument.createElement('div');
    scrim.className = 'ru-dialog-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    // The scrim leaves with the panel: ng-primitives marks the panel data-exit before removing it.
    const exit = new MutationObserver(() => {
      const leaving = host.hasAttribute('data-exit');
      scrim.toggleAttribute('data-exit', leaving);
      if (leaving) this.handOver(host);
    });
    exit.observe(host, { attributes: true, attributeFilter: ['data-exit'] });

    afterNextRender(() => {
      host.before(scrim);
      requestAnimationFrame(() => scrim.setAttribute('data-on', ''));
      const trigger = this.ref.config.triggerElement;
      if (!trigger?.isConnected) return;
      originFrom(trigger, host);
      this.morph(trigger, host);
    });
    inject(DestroyRef).onDestroy(() => {
      exit.disconnect();
      this.morphing.forEach((a) => a.cancel());
      scrim.remove();
    });
  }

  /** Close with an optional result. */
  close(result?: unknown): void {
    this.ref.close(result);
  }

  /** Grows the panel out of the trigger's box with the spring; the content fades in late. The exit reverses it. */
  private morph(trigger: HTMLElement, panel: HTMLElement): void {
    if (this.speed.instant()) return;
    const t = trigger.getBoundingClientRect();
    // The layout box, not the bounding box: the CSS entrance has already scaled the panel down.
    const p = { left: panel.offsetLeft, top: panel.offsetTop, width: panel.offsetWidth, height: panel.offsetHeight };
    const duration = this.speed.ms(RU_DURATION.morph);
    const inTrigger = `translate(${t.left - p.left}px, ${t.top - p.top}px) scale(${t.width / p.width}, ${t.height / p.height})`;
    panel.style.transformOrigin = '0 0';
    panel.style.setProperty('--dialog-exit', inTrigger);
    const grow = panel.animate(
      [
        { transform: inTrigger, opacity: 0.6 },
        { transform: 'none', opacity: 1 },
      ],
      { duration, easing: this.speed.spring },
    );
    const content = [...(panel.firstElementChild?.children ?? [])].filter((el) => !(el instanceof SVGElement));
    // A delay, not a held keyframe: easing the whole effect would pull the hold forward and show
    // the text while the panel is still squashed.
    const fades = content.map((el) =>
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duration * 0.65, delay: duration * 0.35, easing: RU_EASE.out, fill: 'backwards' }),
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
    if (!live.length) return;
    const now = getComputedStyle(panel);
    for (const t of panel.getAnimations()) {
      if (!(t instanceof CSSTransition) || !(t.effect instanceof KeyframeEffect)) continue;
      const prop = t.transitionProperty;
      if (prop !== 'transform' && prop !== 'opacity') continue;
      const [from, to] = t.effect.getKeyframes();
      t.effect.setKeyframes([{ ...from, [prop]: now[prop] }, to]);
    }
    // Content keeps the opacity it reached; the panel fades it out with itself.
    live.forEach((a) => {
      if ((a.effect as KeyframeEffect | null)?.target !== panel) commitRunning(a);
      a.cancel();
    });
  }
}

/** The dialog's title; labels the dialog. */
@Directive({ selector: '[ruDialogTitle]', hostDirectives: [NgpDialogTitle], host: { class: 'ru-dialog-title' } })
export class RuDialogTitle {}

/** The dialog's description; describes the dialog. */
@Directive({ selector: '[ruDialogDescription]', hostDirectives: [NgpDialogDescription], host: { class: 'ru-dialog-description' } })
export class RuDialogDescription {}

/** The action row. The primary action goes last, on the right. */
@Directive({ selector: '[ruDialogActions]', host: { class: 'ru-dialog-actions' } })
export class RuDialogActions {}

/** Closes the enclosing dialog or drawer on click, with an optional result. */
@Directive({ selector: '[ruDialogClose]', host: { '(click)': 'close()' } })
export class RuDialogClose {
  readonly result = input<unknown>(undefined, { alias: 'ruDialogClose' });
  private readonly ref = injectDialogRef();

  protected close(): void {
    this.ref.close(this.result());
  }
}

export const RU_DIALOG = [RuDialogTrigger, RuDialog, RuDialogTitle, RuDialogDescription, RuDialogActions, RuDialogClose] as const;
