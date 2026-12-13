import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  inject,
  input,
  model,
  untracked,
  viewChild,
} from '@angular/core';
import { RUBY_BOUNCE, RUBY_DURATION, RubyMotion, RubySpring } from '../../foundations/motion/motion';
import { RubyInteractive } from '../../foundations/interactions/interactive';
import { RubyShapeAnimator } from '../../foundations/shape/animator';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyIcon } from '../../icons/icon';
import { rubyPause, rubyPlay } from '../../icons/icons';
import { pinchShape } from './player-kinds';
import { injectRubyLabels } from '../../services/labels';

/**
 * How the play button is painted: `primary` is the call-to-action ruby on its own raised cap,
 * `control` leaves it the same neutral material as the bar, the droplet the bar pinches off from.
 */
export type RubyPinchPlayerPaint = 'primary' | 'control';

/** The pinch neck holds until the gap reaches this share of the resting gap, then snaps. */
const SNAP_AT = 0.8;

/**
 * A compact play button that opens into a mini player. Pressing play grows the bar out of the
 * button (motion starts where the user acted) and pinches off through a concave neck that thins
 * and snaps, like a droplet leaving; play morphs into pause. Pausing hides the content first, then
 * folds the bar back in.
 *
 *   <ruby-pinch-player [(playing)]="playing" [progress]="0.4" time="1:24" />
 */
@Component({
  selector: 'ruby-pinch-player',
  imports: [RubyShape, RubyLayer, RubyInteractive, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface" #surface="rubyShape" [rubyShape]="kind" [rubyShapeTargets]="[track, button]" rubyLayer="1" rubyPaint="control">
      <div #track class="track" aria-hidden="true">
        <div class="content">
          <span class="bar"><span class="fill" [style.--p]="progress()"></span></span>
          @if (time()) {
            <span class="time">{{ time() }}</span>
          }
        </div>
      </div>
      <button
        #button
        type="button"
        class="button"
        rubyShape
        rubyInteractive
        [attr.data-layer]="buttonPaint() === 'primary' ? 1 : null"
        data-paint="primary"
        [attr.aria-label]="playing() ? labels.pause : labels.play"
        [attr.aria-pressed]="playing()"
        (click)="playing.set(!playing())"
      >
        <ruby-icon [icon]="playing() ? rubyPause : rubyPlay" morph="spring" />
      </button>
    </div>
  `,
  styleUrl: './pinch-player.scss',
  host: { class: 'ruby-pinch-player', '[attr.data-button-paint]': 'buttonPaint()' },
})
export class RubyPinchPlayer {
  protected readonly labels = injectRubyLabels();
  readonly playing = model(false);
  readonly buttonPaint = input<RubyPinchPlayerPaint>('primary');
  /** Playback position, 0 to 1. */
  readonly progress = input(0);
  /** Elapsed time label, e.g. `1:24`. */
  readonly time = input('');

  protected readonly rubyPlay = rubyPlay;
  protected readonly rubyPause = rubyPause;
  /** One pill around bar and button while they touch, then a waist that thins and snaps. */
  protected readonly kind = pinchShape;
  private contentOn = false;

  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly surface = viewChild.required<RubyShape>('surface');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly motion = inject(RubyMotion);
  private readonly animator = inject(RubyShapeAnimator);
  /** How open the player is: 0 is the button alone, 1 the full bar. */
  private readonly open = new RubySpring(0, RUBY_BOUNCE.bouncy);
  private stop: (() => void) | null = null;
  private closing?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => this.layout(this.open.at(performance.now())));
    afterRenderEffect({
      write: () => {
        const playing = this.playing();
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
    this.closing = setTimeout(() => this.run(0), this.motion.ms(RUBY_DURATION.hover));
  }

  private run(target: number): void {
    const now = performance.now();
    if (this.open.target === target && this.open.settled(now)) {
      this.layout(target);
      return;
    }
    this.open.to(target, this.motion.ms(RUBY_DURATION.morph), now);
    // A drive already running follows the retargeted spring.
    if (this.stop) return;
    let running = true;
    const stop = this.animator.drive(
      (t) => {
        this.layout(this.open.at(t));
        if (!this.open.settled(t)) return true;
        running = false;
        this.stop = null;
        return false;
      },
      () => [this.surface()],
    );
    // At Instant the first step settles inside drive(), before there is a drive to remember.
    if (running) this.stop = stop;
  }

  /** Writes the bar's size for an openness `p`; the shape redraws from it in the same frame. */
  private layout(p: number): void {
    const style = getComputedStyle(this.host);
    const size = parseFloat(style.getPropertyValue('--size')) || 48;
    const full = parseFloat(style.getPropertyValue('--bar')) || 220;
    const gapEnd = parseFloat(style.getPropertyValue('--gap')) || 10;
    // The bar starts as the button's own circle and travels left until a gap opens between them.
    const track = this.track().nativeElement.style;
    const right = Math.max(0, (size + gapEnd) * p);
    track.right = `${right}px`;
    track.width = `${Math.max(size, size + (full - size) * p)}px`;
    const gap = right - size;
    const hold = 1 - Math.min(1, Math.max(0, gap / (gapEnd * SNAP_AT)));
    this.surface().setVars({ '--neck': size * hold });
    this.showContent(p > 0.8 && this.playing());
  }

  private showContent(on: boolean): void {
    if (on === this.contentOn) return;
    this.contentOn = on;
    this.host.querySelector('.content')?.toggleAttribute('data-on', on);
  }
}
