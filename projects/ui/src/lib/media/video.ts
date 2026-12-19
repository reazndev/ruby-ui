import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgpSlider, NgpSliderRange, NgpSliderThumb, NgpSliderTrack } from 'ng-primitives/slider';

import { RubyIconButton } from '../actions/button';
import { isNonZero } from '../foundations/numeric';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { rubyMaximize2, rubyPause, rubyPlay, rubyVolume2, rubyVolumeX } from '../icons/icons';
import { RubyAspectFrame } from '../layout/aspect-frame';
import { injectRubyLabels } from '../services/labels';

/** Idle time (ms) before the controls of a playing video fade. */
const IDLE = 1800;

const clock = (s: number) => {
  const t = Math.max(0, Math.floor(Number.isFinite(s) ? s : 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/**
 * A video with a poster and minimal controls: play, a scrubber, time, sound and full screen on a +1
 * pill that floats over the bottom and fades away while the video plays and the pointer rests. The
 * play button morphs between play and pause. Clicking the picture plays and pauses (on touch, the
 * first tap on hidden controls shows them); the scrubber is an ng-primitives slider (arrow keys seek).
 *
 *   <ruby-video src="clip.webm" poster="clip.jpg" label="Product tour" ratio="16/10" />
 */
@Component({
  selector: 'ruby-video',
  imports: [
    RubyAspectFrame,
    RubyIconButton,
    RubyShape,
    RubyLayer,
    NgpSlider,
    NgpSliderTrack,
    NgpSliderRange,
    NgpSliderThumb,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-video',
    '[attr.data-playing]': 'playing() ? "" : null',
    '[attr.data-idle]': 'idle() ? "" : null',
    '(pointermove)': 'wake()',
    '(pointerleave)': 'playing() && idle.set(true)',
    '(focusin)': 'wake()',
  },
  template: `
    <ruby-aspect-frame [ratio]="ratio()">
      <video
        #video
        [attr.referrerpolicy]="referrerPolicy()"
        [attr.crossorigin]="crossOrigin()"
        [src]="src()"
        [poster]="poster()"
        [muted]="muted()"
        [loop]="loop()"
        playsinline
        preload="metadata"
        [attr.aria-label]="label()"
        (pointerdown)="tapWakes = $event.pointerType !== 'mouse' && playing() && idle()"
        (click)="onVideoClick()"
        (play)="playingState.set(true); wake()"
        (pause)="playingState.set(false); idle.set(false)"
        (timeupdate)="time.set(video.currentTime)"
        (durationchange)="setDuration(video.duration)"
        (emptied)="time.set(0); duration.set(0)"
        (volumechange)="mutedState.set(video.muted)"
      ></video>
      <div
        class="ruby-video-pill"
        rubyShape
        rubyLayer="1"
      >
        <button
          rubyIconButton
          round
          size="sm"
          [icon]="playing() ? pauseIcon : playIcon"
          [aria-label]="playing() ? labels.pause : labels.play"
          (click)="toggle()"
        ></button>
        <div
          class="ruby-video-scrub"
          ngpSlider
          [ngpSliderValue]="time()"
          [ngpSliderMax]="duration() || 1"
          ngpSliderStep="0.1"
          (ngpSliderValueChange)="seek($event)"
          (pointerdown)="keyed.set(false)"
        >
          <div
            class="ruby-video-track"
            ngpSliderTrack
          >
            <div
              class="ruby-video-fill"
              ngpSliderRange
            ></div>
            <!-- template-disable-next-line interactive-supports-focus -- ngpSliderThumb makes it focusable -->
            <span
              class="ruby-video-thumb"
              ngpSliderThumb
              [attr.aria-label]="labels.seek"
              [attr.aria-valuetext]="clock(time())"
              [attr.data-keyed]="keyed() ? '' : null"
              (keydown)="keyed.set(true)"
              (blur)="keyed.set(false)"
            ></span>
          </div>
        </div>
        <span class="ruby-video-time"
          >{{ clock(time()) }}
          @if (duration()) {
            <span> / {{ clock(duration()) }}</span>
          }
        </span>
        <button
          rubyIconButton
          round
          size="sm"
          [icon]="muted() ? mutedIcon : soundIcon"
          [aria-label]="muted() ? labels.unmute : labels.mute"
          (click)="video.muted = !video.muted"
        ></button>
        <button
          rubyIconButton
          round
          size="sm"
          [icon]="fullIcon"
          [aria-label]="labels.fullScreen"
          (click)="fullscreen()"
        ></button>
      </div>
    </ruby-aspect-frame>
  `,
  styleUrl: './video.scss',
})
export class RubyVideo {
  readonly referrerPolicy = input<ReferrerPolicy>();
  readonly crossOrigin = input<'anonymous' | 'use-credentials'>();
  protected readonly labels = injectRubyLabels();
  readonly src = input.required<string>();
  readonly poster = input<string>('');
  /** Accessible name of the video. */
  readonly label = input.required<string>();
  readonly ratio = input<string | number>('16/9');
  readonly loop = input(true, { transform: booleanAttribute });

  protected readonly playingState = signal(false);
  protected readonly mutedState = signal(true);
  readonly playing = this.playingState.asReadonly();
  readonly muted = this.mutedState.asReadonly();
  protected readonly time = signal(0);
  protected readonly duration = signal(0);
  protected readonly idle = signal(false);
  /** Arrow keys seek after a click focused the thumb: the slider still counts it as pointer focus. */
  protected readonly keyed = signal(false);
  protected readonly clock = clock;
  protected readonly playIcon = rubyPlay;
  protected readonly pauseIcon = rubyPause;
  protected readonly soundIcon = rubyVolume2;
  protected readonly mutedIcon = rubyVolumeX;
  protected readonly fullIcon = rubyMaximize2;
  private readonly videoRef = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /**
   * A touch screen has no pointer to rest, so the controls come back only on a tap. The first tap
   * on a playing, idle video shows them instead of pausing it.
   */
  protected tapWakes = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** A tap on a quiet player only brings the controls back; a click plays or pauses. */
  protected onVideoClick(): void {
    const wakes = this.tapWakes;
    this.tapWakes = false;
    if (wakes) {
      this.wake();
    } else {
      this.toggle();
    }
  }

  toggle(): void {
    const v = this.videoRef().nativeElement;
    if (v.paused) {
      v.play().catch(() => this.playingState.set(false));
    } else {
      v.pause();
    }
  }

  protected setDuration(seconds: number): void {
    this.duration.set(Number.isFinite(seconds) ? seconds : 0);
  }

  protected seek(t: number): void {
    if (!isNonZero(this.duration())) {
      return;
    }
    this.videoRef().nativeElement.currentTime = t;
    this.time.set(t);
  }

  protected fullscreen(): void {
    const host: Partial<HTMLElement> = this.host;
    host.requestFullscreen?.().catch(() => undefined);
  }

  /**
   * Shows the controls; while playing they fade again after a rest. Keyboard focus inside keeps
   * them, a clicked button does not.
   */
  protected wake(): void {
    this.idle.set(false);
    clearTimeout(this.timer);
    if (this.playing()) {
      this.timer = setTimeout(
        () => this.host.matches(':has(:focus-visible, [data-keyed])') || this.idle.set(true),
        IDLE,
      );
    }
  }
}
