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
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { RubyShape } from '../foundations/shape';
import { floatConfig, floatMotion } from './float';
import { RubyKbd } from '../fields/kbd';

export interface RubyTooltipContent {
  readonly label: string;
  readonly kbd: string;
  readonly description: string;
}

/** How long a long-pressed tooltip stays after the finger lifts. */
const TOUCH_LINGER = 1500;

/**
 * A short label on hover or keyboard focus, with an optional key hint. Add a description for the
 * rich form: a bold title over a quieter line that wraps at `--tooltip-max` (220px).
 *
 *   <button rubyTooltip="Archive" rubyTooltipKbd="e">…</button>
 *   <button rubyTooltip="Snooze" rubyTooltipDescription="Hides the thread until the time you pick.">…</button>
 *
 * Triggers form one delay group: after the first tooltip shows, moving to another trigger within
 * the cooldown shows its tooltip at once, and the tooltip glides over from the previous trigger.
 */
@Directive({
  selector: '[rubyTooltip]',
  providers: [floatConfig(provideTooltipConfig, { showDelay: 450, hideDelay: 60, cooldown: 450, offset: 8 })],
  hostDirectives: [
    {
      directive: NgpTooltipTrigger,
      inputs: [
        'ngpTooltipTriggerPlacement: rubyTooltipPlacement',
        'ngpTooltipTriggerDisabled: rubyTooltipDisabled',
        'ngpTooltipTriggerShowDelay: rubyTooltipShowDelay',
      ],
    },
  ],
  host: {
    '(pointerdown)': 'press($event)',
    '(pointerup)': 'release($event)',
    '(pointercancel)': 'release($event)',
    '(mouseenter)': 'enter($event)',
  },
})
export class RubyTooltipTrigger {
  readonly label = input.required<string>({ alias: 'rubyTooltip' });
  /** Shortcut shown after the label, in `ruby-kbd` syntax (`mod+k`, `e`). */
  readonly kbd = input('', { alias: 'rubyTooltipKbd' });
  /** A second, quieter line under the label; switches to the rich form. */
  readonly description = input('', { alias: 'rubyTooltipDescription' });

  private readonly state = injectTooltipTriggerState<RubyTooltipContent>();
  /** When the last touch lifted, to tell the mouse events a phone sends after a tap from a real pointer. */
  private touchEnd = -Infinity;
  private lift: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const state = this.state;
    state().setTooltip(RubyTooltip);
    effect(() =>
      state().setContext({ label: this.label(), kbd: this.kbd(), description: this.description() }),
    );
    inject(DestroyRef).onDestroy(() => clearTimeout(this.lift));
  }

  // Touch has no hover: a long press shows the tooltip (after the usual delay) and it stays a moment
  // after the finger lifts; a tap or a scroll shows nothing.
  protected press(e: PointerEvent): void {
    if (e.pointerType !== 'touch') return;
    clearTimeout(this.lift);
    this.state().show();
  }

  protected release(e: PointerEvent): void {
    if (e.pointerType !== 'touch') return;
    this.touchEnd = e.timeStamp;
    if (e.type === 'pointerup' && this.state().open()) this.lift = setTimeout(() => this.state().hide(), TOUCH_LINGER);
    else this.state().hide(true);
  }

  /** The mouseenter a phone sends after a tap would open the tooltip on hover's delay; cancel it. */
  protected enter(e: MouseEvent): void {
    if (e.timeStamp - this.touchEnd < 1000 && !this.state().open()) this.state().hide(true);
  }
}

/** The tooltip shown last, so the next one in the delay group can glide over from it. */
let last: {
  left: number;
  top: number;
  width: number;
  height: number;
  body: Node;
  trigger: Element | null;
  /** A still copy left in its place until the next tooltip is placed (see `leaveGhost`). */
  ghost: HTMLElement | null;
} | null = null;

/**
 * In a delay-group swap ng-primitives removes the old tooltip at once, but the new one shows only
 * after floating-ui has placed it, a frame or two later. A still copy of the old one bridges that
 * gap, so the glide never starts from an empty frame.
 */
function leaveGhost(host: HTMLElement): HTMLElement {
  const ghost = host.cloneNode(true) as HTMLElement;
  ghost.removeAttribute('id');
  ghost.setAttribute('aria-hidden', 'true');
  host.ownerDocument.body.append(ghost);
  // Nothing may follow (the pointer left the group), so it never outlives a short swap.
  setTimeout(() => ghost.remove(), 300);
  return ghost;
}

@Component({
  selector: 'ruby-tooltip',
  imports: [RubyShape, RubyKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpTooltip],
  host: {
    class: 'ruby-tooltip ruby-float',
    '[class.ruby-tooltip-rich]': '!!content().description',
  },
  template: `
    <div #surface class="ruby-float-surface" rubyShape>
      <span #clip class="ruby-tooltip-clip">
        <span #body class="ruby-tooltip-body">
          <span class="ruby-tooltip-text">
            <span class="ruby-tooltip-label">{{ content().label }}</span>
            @if (content().description) {
              <span class="ruby-tooltip-description">{{ content().description }}</span>
            }
          </span>
          @if (content().kbd) {
            <ruby-kbd [keys]="content().kbd" />
          }
        </span>
      </span>
    </div>
  `,
  styleUrl: './tooltip.scss',
})
export class RubyTooltip {
  protected readonly content = injectTooltipContext<RubyTooltipContent>();
  private readonly surface = viewChild.required<ElementRef<HTMLElement>>('surface');
  private readonly clip = viewChild.required<ElementRef<HTMLElement>>('clip');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly motion = inject(RubyMotion);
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
      if (!placed) return;
      last?.ghost?.remove();
      const ghost = this.overlay.instantTransition() && !this.motion.instant() ? leaveGhost(host) : null;
      last = { ...placed, body: this.body().nativeElement.cloneNode(true), trigger: this.trigger(), ghost };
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
    from?.ghost?.remove();
    if (!from || this.motion.instant() || !this.overlay.instantTransition()) return false;
    const { x = 0, y = 0 } = this.overlay.position();
    const dx = from.left - x;
    const dy = from.top - y;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return true;
    const duration = this.motion.ms(RUBY_DURATION.move);
    const easing = RUBY_EASE.io;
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
    out.classList.add('ruby-tooltip-out');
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
