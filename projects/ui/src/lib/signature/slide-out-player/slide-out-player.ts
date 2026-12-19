import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  model,
  untracked,
  viewChild,
} from '@angular/core';

import { RubyIconButton } from '../../actions/button';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { RubySpring } from '../../foundations/motion/spring';
import { RubyShapeAnimator } from '../../foundations/shape/animator';
import { RubyShape } from '../../foundations/shape/shape';
import { rubyPause, rubyPlay } from '../../icons/icons';
import { injectRubyLabels } from '../../services/labels';

/**
 * How the play button is painted: `primary` is the primary button (the call to action), `control`
 * the neutral secondary button.
 */
export type RubySlideOutPlayerPaint = 'primary' | 'control';

/**
 * A compact play button that opens into a mini player. Pressing play slides a sunken bar out from
 * under the button (motion starts where the user acted). The button keeps its place and covers
 * the bar's round end, so the two read as one piece; play morphs into pause. Pausing hides the
 * content first, then draws the bar back under the button.
 *
 *   <ruby-slide-out-player [(playing)]="playing" [progress]="0.4" time="1:24" />
 */
@Component({
  selector: 'ruby-slide-out-player',
  imports: [RubyShape, RubyIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #track
      class="track"
      rubyShape
      data-layer="-1"
      aria-hidden="true"
    >
      <div class="content">
        <span class="bar"
          ><span
            class="fill"
            [style.--p]="progress()"
          ></span
        ></span>
        @if (time()) {
          <span class="time">{{ time() }}</span>
        }
      </div>
    </div>
    <button
      rubyIconButton
      round
      size="lg"
      class="button"
      [variant]="buttonPaint() === 'primary' ? 'primary' : 'secondary'"
      [icon]="playing() ? rubyPause : rubyPlay"
      [aria-label]="playing() ? labels.pause : labels.play"
      [attr.aria-pressed]="playing()"
      (click)="playing.set(!playing())"
    ></button>
  `,
  styleUrl: './slide-out-player.scss',
  host: { class: 'ruby-slide-out-player', '[attr.data-button-paint]': 'buttonPaint()' },
})
export class RubySlideOutPlayer {
  protected readonly labels = injectRubyLabels();
  readonly playing = model(false);
  readonly buttonPaint = input<RubySlideOutPlayerPaint>('primary');
  /** Playback position, 0 to 1. */
  readonly progress = input(0);
  /** Elapsed time label, e.g. `1:24`. */
  readonly time = input('');

  protected readonly rubyPlay = rubyPlay;
  protected readonly rubyPause = rubyPause;
  private contentOn = false;

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly trackShape = viewChild.required('track', { read: RubyShape });
  private readonly motion = inject(RubyMotion);
  private readonly animator = inject(RubyShapeAnimator);
  /** How open the player is: 0 is the button alone, 1 the full bar. */
  private readonly open = new RubySpring(0);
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
    if (this.stop) {
      return;
    }
    const drive = { running: true };
    const stop = this.animator.drive(
      (t) => {
        this.layout(this.open.at(t));
        if (!this.open.settled(t)) {
          return true;
        }
        drive.running = false;
        this.stop = null;
        return false;
      },
      () => [this.trackShape()],
    );
    // At Instant the first step settles inside drive(), before there is a drive to remember.
    if (drive.running) {
      this.stop = stop;
    }
  }

  /**
   * Writes how open the bar is; CSS turns it into a width from `--size`, `--bar` and the
   * container, so a size change while open needs no redraw from here.
   */
  private layout(p: number): void {
    this.host.style.setProperty('--open', `${Math.max(0, p)}`);
    this.showContent(p > 0.8 && this.playing());
  }

  private showContent(on: boolean): void {
    if (on === this.contentOn) {
      return;
    }
    this.contentOn = on;
    this.host.querySelector('.content')?.toggleAttribute('data-on', on);
  }
}
