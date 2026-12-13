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
import { RU_BOUNCE, RU_DURATION, RuMotion, RuSpring } from '../../foundations/motion/motion';
import { RuShapeAnimator } from '../../foundations/shape/animator';
import { RuIconButton } from '../../actions/button';
import { RuShape } from '../../foundations/shape/shape';
import { ruPause, ruPlay } from '../../icons/icons';

/**
 * How the play button is painted: `primary` is the primary button (the call to action), `control`
 * the neutral secondary button.
 */
export type RuSlideOutPlayerPaint = 'primary' | 'control';

/**
 * A compact play button that opens into a mini player. Pressing play slides a sunken bar out from
 * under the button (motion starts where the user acted). The button keeps its place and covers
 * the bar's round end, so the two read as one piece; play morphs into pause. Pausing hides the
 * content first, then draws the bar back under the button.
 *
 *   <ru-slide-out-player [(playing)]="playing" [progress]="0.4" time="1:24" />
 */
@Component({
  selector: 'ru-slide-out-player',
  imports: [RuShape, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #track class="track" ruShape data-layer="-1" aria-hidden="true">
      <div class="content">
        <span class="bar"><span class="fill" [style.--p]="progress()"></span></span>
        @if (time()) {
          <span class="time">{{ time() }}</span>
        }
      </div>
    </div>
    <button
      ruIconButton
      round
      size="lg"
      class="button"
      [variant]="buttonPaint() === 'primary' ? 'primary' : 'secondary'"
      [icon]="playing() ? ruPause : ruPlay"
      [aria-label]="playing() ? 'Pause' : 'Play'"
      [attr.aria-pressed]="playing()"
      (click)="playing.set(!playing())"
    ></button>
  `,
  styleUrl: './slide-out-player.scss',
  host: { class: 'ru-slide-out-player', '[attr.data-button-paint]': 'buttonPaint()' },
})
export class RuSlideOutPlayer {
  readonly playing = model(false);
  readonly buttonPaint = input<RuSlideOutPlayerPaint>('primary');
  /** Playback position, 0 to 1. */
  readonly progress = input(0);
  /** Elapsed time label, e.g. `1:24`. */
  readonly time = input('');

  protected readonly ruPlay = ruPlay;
  protected readonly ruPause = ruPause;
  private contentOn = false;

  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly trackShape = viewChild.required('track', { read: RuShape });
  private readonly motion = inject(RuMotion);
  private readonly animator = inject(RuShapeAnimator);
  /** How open the player is: 0 is the button alone, 1 the full bar. */
  private readonly open = new RuSpring(0, RU_BOUNCE.bouncy);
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
    this.closing = setTimeout(() => this.run(0), this.motion.ms(RU_DURATION.hover));
  }

  private run(target: number): void {
    const now = performance.now();
    if (this.open.target === target && this.open.settled(now)) {
      this.layout(target);
      return;
    }
    this.open.to(target, this.motion.ms(RU_DURATION.morph), now);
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
      () => [this.trackShape()],
    );
    // At Instant the first step settles inside drive(), before there is a drive to remember.
    if (running) this.stop = stop;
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
    if (on === this.contentOn) return;
    this.contentOn = on;
    this.host.querySelector('.content')?.toggleAttribute('data-on', on);
  }
}
