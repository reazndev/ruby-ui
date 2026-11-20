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
  contentChild,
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
import { originFrom } from '../foundations/motion/effects';
import { RuLayer, RuShape, badgeNotchShape } from '../foundations/shape';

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
 * How the dialog enters:
 * - `scale`: centred, scales and fades in from the trigger.
 * - `morph`: grows out of the trigger's box; the content fades in once it has room.
 * - `sheet`: centred on wide screens, a bottom sheet below 640px.
 */
export type RuDialogMotion = 'scale' | 'morph' | 'sheet';

/** Marks the icon badge of an alert dialog; the panel is notched around it. */
@Directive({ selector: '[ruDialogBadge]', host: { class: 'ru-dialog-badge' } })
export class RuDialogBadge {}

/**
 * A modal panel on layer +2 with 20px corners over a blurred backdrop.
 *
 *   <ru-dialog motion="scale">
 *     <h2 ruDialogTitle>Rename</h2>
 *     <p ruDialogDescription>…</p>
 *     <footer ruDialogActions>…</footer>
 *   </ru-dialog>
 *
 * For a confirmation, set `role="alertdialog"` and `tone="danger"`, and open it with
 * `ruDialogTriggerCloseOnOutsideClick="false"`. A `[ruDialogBadge]` child sits in a notch cut into
 * the top-left corner.
 *
 * The host is the dialog itself (ng-primitives `ngpDialog`), so the title and description inside
 * can find it. The backdrop is a sibling element the component adds next to it.
 */
@Component({
  selector: 'ru-dialog',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpDialog, inputs: ['ngpDialogRole: role'] }],
  host: {
    class: 'ru-dialog',
    '[attr.data-motion]': 'motion()',
    '[attr.data-tone]': 'tone()',
  },
  template: `
    <div class="ru-dialog-surface" [ruShape]="badge() ? notch : ''" [ruShapeTarget]="badge()?.nativeElement" ruLayer="2">
      <ng-content />
    </div>
  `,
  styleUrl: './dialog.scss',
})
export class RuDialog {
  readonly motion = input<RuDialogMotion>('scale');
  readonly tone = input<'neutral' | 'danger'>('neutral');

  protected readonly notch = badgeNotchShape;
  protected readonly badge = contentChild(RuDialogBadge, { read: ElementRef });
  private readonly ref = injectDialogRef();
  private readonly speed = inject(RuMotion);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const scrim = host.ownerDocument.createElement('div');
    scrim.className = 'ru-dialog-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    // The scrim leaves with the panel: ng-primitives marks the panel data-exit before removing it.
    const exit = new MutationObserver(() => scrim.toggleAttribute('data-exit', host.hasAttribute('data-exit')));
    exit.observe(host, { attributes: true, attributeFilter: ['data-exit'] });

    afterNextRender(() => {
      host.before(scrim);
      requestAnimationFrame(() => scrim.setAttribute('data-on', ''));
      const trigger = this.ref.config.triggerElement;
      if (!trigger?.isConnected) return;
      originFrom(trigger, host);
      if (this.motion() === 'morph') this.morph(trigger, host);
    });
    inject(DestroyRef).onDestroy(() => {
      exit.disconnect();
      scrim.remove();
    });
  }

  /** Close with an optional result. */
  close(result?: unknown): void {
    this.ref.close(result);
  }

  /** Grows the panel out of the trigger's box with the spring; the content fades in late. */
  private morph(trigger: HTMLElement, panel: HTMLElement): void {
    if (this.speed.instant()) return;
    const t = trigger.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    const duration = this.speed.ms(RU_DURATION.morph);
    panel.style.transformOrigin = '0 0';
    panel.animate(
      [
        { transform: `translate(${t.left - p.left}px, ${t.top - p.top}px) scale(${t.width / p.width}, ${t.height / p.height})`, opacity: 0.6 },
        { transform: 'none', opacity: 1 },
      ],
      { duration, easing: this.speed.spring },
    );
    const content = [...(panel.firstElementChild?.children ?? [])].filter((el) => !(el instanceof SVGElement));
    content.forEach((el) => el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration, easing: RU_EASE.out }));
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

export const RU_DIALOG = [RuDialogTrigger, RuDialog, RuDialogBadge, RuDialogTitle, RuDialogDescription, RuDialogActions, RuDialogClose] as const;
