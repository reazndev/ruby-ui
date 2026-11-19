import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
  untracked,
  viewChild,
} from '@angular/core';
import { RU_BOUNCE, RU_DURATION, RuMotion, RuSpring } from '../../foundations/motion/motion';
import { RuInteractive } from '../../foundations/interactions/interactive';
import { RuShapeAnimator } from '../../foundations/shape/animator';
import { bridgeShape, edgeNotchShape } from '../../foundations/shape/joins';
import { ShapeKind, rectShape } from '../../foundations/shape/kinds';
import { RuLayer } from '../../foundations/shape/layer';
import { RuShape } from '../../foundations/shape/shape';
import { RuIcon } from '../../icons/icon';
import { ruPause, ruPlay } from '../../icons/icons';
import { onFirstTarget, pinchShape } from './player-kinds';

/**
 * - `pinch`: the bar stretches out of the button and pinches off through a concave neck that thins
 *   and snaps, like a droplet leaving.
 * - `notch`: the bar grows out from under the button, which stays docked in a notch cut into the
 *   bar's top edge (a cradle).
 * - `grow`: one pill grows from the button and the button rides along at its end.
 */
export type RuPinchPlayerVariant = 'pinch' | 'notch' | 'grow';

/** The pinch neck holds until the gap reaches this share of the resting gap, then snaps. */
const SNAP_AT = 0.8;

/**
 * A compact play button that opens into a mini player. Pressing play grows the bar out of the
 * button (motion starts where the user acted) and morphs play into pause; pausing hides the
 * content first, then folds the bar back in.
 *
 *   <ru-pinch-player [(playing)]="playing" [progress]="0.4" time="1:24" />
 */
@Component({
  selector: 'ru-pinch-player',
  imports: [RuShape, RuLayer, RuInteractive, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface" #surface="ruShape" [ruShape]="kind()" [ruShapeTargets]="[track, button]" ruLayer="1" ruPaint="control">
      <div #track class="track" aria-hidden="true">
        <div class="content">
          <span class="bar"><span class="fill" [style.width.%]="progress() * 100"></span></span>
          @if (time()) {
            <span class="time">{{ time() }}</span>
          }
        </div>
      </div>
      <button
        #button
        type="button"
        class="button"
        ruShape
        ruInteractive
        [attr.data-layer]="variant() === 'pinch' ? null : 1"
        data-paint="primary"
        [attr.aria-label]="playing() ? 'Pause' : 'Play'"
        [attr.aria-pressed]="playing()"
        (click)="playing.set(!playing())"
      >
        <ru-icon [icon]="playing() ? ruPause : ruPlay" morph="spring" />
      </button>
    </div>
  `,
  styleUrl: './pinch-player.scss',
  host: { class: 'ru-pinch-player', '[attr.data-variant]': 'variant()' },
})
export class RuPinchPlayer {
  readonly playing = model(false);
  readonly variant = input<RuPinchPlayerVariant>('pinch');
  /** Playback position, 0 to 1. */
  readonly progress = input(0);
  /** Elapsed time label, e.g. `1:24`. */
  readonly time = input('');

  protected readonly ruPlay = ruPlay;
  protected readonly ruPause = ruPause;
  protected readonly kind = computed<ShapeKind>(() => KINDS[this.variant()]);
  private contentOn = false;

  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly surface = viewChild.required<RuShape>('surface');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly motion = inject(RuMotion);
  private readonly animator = inject(RuShapeAnimator);
  /** How open the player is: 0 is the button alone, 1 the full bar. Bouncy, so it overshoots. */
  private readonly open = new RuSpring(0, RU_BOUNCE.bouncy);
  private stop: (() => void) | null = null;
  private closing?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => this.layout(this.open.at(performance.now())));
    afterRenderEffect({
      write: () => {
        const playing = this.playing();
        this.variant();
        untracked(() => this.toggle(playing));
      },
    });
  }

  private toggle(playing: boolean): void {
    clearTimeout(this.closing);
    if (playing) {
      this.run(1);
      return;
    }
    // Closing reverses opening: the content leaves first, then the bar folds in.
    this.showContent(false);
    this.closing = setTimeout(() => this.run(0), this.motion.ms(RU_DURATION.hover));
  }

  private run(target: number): void {
    const now = performance.now();
    if (this.open.target === target && this.open.settled(now)) {
      this.layout(target);
      return;
    }
    this.open.to(target, this.motion.ms(RU_DURATION.morph), now);
    this.stop ??= this.animator.drive(
      (t) => {
        this.layout(this.open.at(t));
        if (!this.open.settled(t)) return true;
        this.stop = null;
        return false;
      },
      () => [this.surface()],
    );
  }

  /** Writes the bar's size for an openness `p`; the shape redraws from it in the same frame. */
  private layout(p: number): void {
    const style = getComputedStyle(this.host);
    const size = parseFloat(style.getPropertyValue('--size')) || 48;
    const full = parseFloat(style.getPropertyValue('--bar')) || 220;
    const gapEnd = parseFloat(style.getPropertyValue('--gap')) || 10;
    const track = this.track().nativeElement.style;
    const variant = this.variant();
    if (variant === 'pinch') {
      // The bar starts as the button's own circle and travels left until a gap opens between them.
      const right = Math.max(0, (size + gapEnd) * p);
      track.right = `${right}px`;
      track.width = `${Math.max(size, size + (full - size) * p)}px`;
      const gap = right - size;
      const hold = 1 - Math.min(1, Math.max(0, gap / (gapEnd * SNAP_AT)));
      this.surface().setVars({ '--neck': size * hold, '--neck-radius': Math.max(1, gap / 2) });
    } else if (variant === 'notch') {
      // The bar grows left and fades in from under the button; the cradle opens with it.
      const reach = this.host.offsetWidth;
      track.width = `${Math.max(0, reach * Math.min(1.2, p))}px`;
      this.host.style.setProperty('--bar-o', `${Math.min(1, Math.max(0, p * 3))}`);
      this.surface().setVars({ '--notch-gap': 6 * Math.min(1, Math.max(0, p)) });
    } else {
      track.right = '0px';
      track.width = `${Math.max(size, size + (full + gapEnd) * p)}px`;
    }
    this.showContent(p > 0.8 && this.playing());
  }

  private showContent(on: boolean): void {
    if (on === this.contentOn) return;
    this.contentOn = on;
    this.host.querySelector('.content')?.toggleAttribute('data-on', on);
  }
}

const KINDS: Record<RuPinchPlayerVariant, ShapeKind> = {
  pinch: pinchShape(bridgeShape),
  notch: onFirstTarget(edgeNotchShape, 96),
  grow: onFirstTarget(rectShape),
};
