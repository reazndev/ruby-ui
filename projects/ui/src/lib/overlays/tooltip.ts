import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';
import {
  NgpTooltip,
  NgpTooltipTrigger,
  injectTooltipContext,
  injectTooltipTriggerState,
  provideTooltipConfig,
} from 'ng-primitives/tooltip';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { RuShape } from '../foundations/shape';
import { floatMotion } from './float';
import { RuKbd } from '../fields/kbd';

export interface RuTooltipContent {
  readonly label: string;
  readonly kbd: string;
  readonly description: string;
}

/**
 * A short label on hover or keyboard focus, with an optional key hint. Add a description for the
 * rich form: a bold title over a quieter line that wraps at `--tooltip-max` (220px).
 *
 *   <button ruTooltip="Archive" ruTooltipKbd="e">…</button>
 *   <button ruTooltip="Snooze" ruTooltipDescription="Hides the thread until the time you pick.">…</button>
 *
 * Triggers form one delay group: after the first tooltip shows, moving to another trigger within
 * the cooldown shows its tooltip at once, and the tooltip glides over from the previous trigger.
 */
@Directive({
  selector: '[ruTooltip]',
  providers: [provideTooltipConfig({ showDelay: 450, hideDelay: 60, cooldown: 450, offset: 8 })],
  hostDirectives: [
    {
      directive: NgpTooltipTrigger,
      inputs: [
        'ngpTooltipTriggerPlacement: ruTooltipPlacement',
        'ngpTooltipTriggerDisabled: ruTooltipDisabled',
        'ngpTooltipTriggerShowDelay: ruTooltipShowDelay',
      ],
    },
  ],
})
export class RuTooltipTrigger {
  readonly label = input.required<string>({ alias: 'ruTooltip' });
  /** Shortcut shown after the label, in `ru-kbd` syntax (`mod+k`, `e`). */
  readonly kbd = input('', { alias: 'ruTooltipKbd' });
  /** A second, quieter line under the label; switches to the rich form. */
  readonly description = input('', { alias: 'ruTooltipDescription' });

  constructor() {
    const state = injectTooltipTriggerState<RuTooltipContent>();
    state().setTooltip(RuTooltip);
    effect(() =>
      state().setContext({ label: this.label(), kbd: this.kbd(), description: this.description() }),
    );
  }
}

/** The tooltip shown last, so the next one in the delay group can glide over from it. */
let last: { left: number; top: number; width: number; height: number; body: Node; trigger: Element | null } | null = null;

@Component({
  selector: 'ru-tooltip',
  imports: [RuShape, RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpTooltip],
  host: {
    class: 'ru-tooltip ru-float',
    '[class.ru-tooltip-rich]': '!!content().description',
  },
  template: `
    <div #surface class="ru-float-surface" ruShape>
      <span #clip class="ru-tooltip-clip">
        <span #body class="ru-tooltip-body">
          <span class="ru-tooltip-text">
            <span class="ru-tooltip-label">{{ content().label }}</span>
            @if (content().description) {
              <span class="ru-tooltip-description">{{ content().description }}</span>
            }
          </span>
          @if (content().kbd) {
            <ru-kbd [keys]="content().kbd" />
          }
        </span>
      </span>
    </div>
  `,
  styleUrl: './tooltip.scss',
})
export class RuTooltip {
  protected readonly content = injectTooltipContext<RuTooltipContent>();
  private readonly surface = viewChild.required<ElementRef<HTMLElement>>('surface');
  private readonly clip = viewChild.required<ElementRef<HTMLElement>>('clip');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly motion = inject(RuMotion);
  private readonly overlay = injectOverlay();

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    floatMotion({ from: 0.94, enter: (h) => this.glide(h) });
    // Remember where this tooltip sits while it is placed; once detached it has no position.
    let placed: { left: number; top: number; width: number; height: number } | null = null;
    afterRenderEffect(() => {
      const { x, y } = this.overlay.position();
      if (x === undefined || y === undefined) return;
      placed = { left: x, top: y, width: host.offsetWidth, height: host.offsetHeight };
    });
    inject(DestroyRef).onDestroy(() => {
      if (placed) last = { ...placed, body: this.body().nativeElement.cloneNode(true), trigger: this.trigger() };
    });
  }

  private trigger(): Element | null {
    return this.overlay.triggerInjector.get(ElementRef, null)?.nativeElement ?? null;
  }

  /**
   * Glides from the previous tooltip of the delay group: position, size and a label swap in the
   * direction the pointer travelled. The host stays at its final size, so floating-ui keeps it put;
   * the surface inside grows from the old box to the new one.
   */
  private glide(host: HTMLElement): boolean {
    const from = last;
    if (!from || this.motion.instant() || !this.overlay.instantTransition()) return false;
    const { x = 0, y = 0 } = this.overlay.position();
    const dx = from.left - x;
    const dy = from.top - y;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return true;
    const duration = this.motion.ms(RU_DURATION.move);
    const easing = RU_EASE.io;
    const width = host.offsetWidth;
    const height = host.offsetHeight;
    host.style.width = `${width}px`;
    host.style.height = `${height}px`;
    this.surface()
      .nativeElement.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)`, width: `${from.width}px`, height: `${from.height}px` },
          { transform: 'none', width: `${width}px`, height: `${height}px` },
        ],
        { duration, easing },
      )
      .finished.finally(() => {
        host.style.removeProperty('width');
        host.style.removeProperty('height');
      });

    const a = from.trigger?.getBoundingClientRect();
    const b = this.trigger()?.getBoundingClientRect();
    const travel = a && b ? [b.left + b.width / 2 - (a.left + a.width / 2), b.top + b.height / 2 - (a.top + a.height / 2)] : [-dx, -dy];
    const horizontal = Math.abs(travel[0]) >= Math.abs(travel[1]);
    const dir = Math.sign(horizontal ? travel[0] : travel[1]) || 1;
    const shift = (n: number) => (horizontal ? `translateX(${n}px)` : `translateY(${n}px)`);
    const out = from.body as HTMLElement;
    out.classList.add('ru-tooltip-out');
    this.clip().nativeElement.append(out);
    out
      .animate([{ transform: 'none', opacity: 1 }, { transform: shift(-12 * dir), opacity: 0 }], {
        duration: duration * 0.75,
        easing,
        fill: 'forwards',
      })
      .finished.then(() => out.remove(), () => out.remove());
    this.body().nativeElement.animate([{ transform: shift(12 * dir), opacity: 0 }, { transform: 'none', opacity: 1 }], {
      duration,
      easing,
    });
    motionBlur(host, duration, Math.min(1.8, Math.hypot(dx, dy) / 40), horizontal ? 'x' : 'y');
    return true;
  }
}
