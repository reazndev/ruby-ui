import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgpSlider, NgpSliderRange, NgpSliderThumb, NgpSliderTrack } from 'ng-primitives/slider';

import { RubyIconButton } from '../actions/button';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { isNonZero } from '../foundations/numeric';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import {
  rubyMaximize2,
  rubyMinimize2,
  rubyPause,
  rubyPlay,
  rubyVolume2,
  rubyVolumeX,
} from '../icons/icons';
import { RubyAspectFrame } from '../layout/aspect-frame';
import { injectRubyLabels } from '../services/labels';

/** Idle time (ms) before the controls of a playing video fade. */
const IDLE = 1800;

const idleMs = (ms: number) => (Number.isFinite(ms) && ms >= 0 ? ms : IDLE);

const clock = (s: number) => {
  const t = Math.max(0, Math.floor(Number.isFinite(s) ? s : 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/**
 * A video with a poster and minimal controls: play, a scrubber, time, sound and full screen on a +1
 * pill that floats over the bottom and fades away while the video plays and the pointer rests. The
 * play button morphs between play and pause. Clicking the picture plays and pauses (on touch, the
 * first tap on hidden controls shows them); the scrubber is an ng-primitives slider (arrow keys seek).
 * `[(playing)]` and `[(muted)]` bind playback; `<track>` children become the video's caption tracks.
 *
 *   <ruby-video src="clip.webm" poster="clip.jpg" label="Product tour" ratio="16/10" />
 *   <ruby-video src="talk.mp4" label="Keynote" [(playing)]="on">
 *     <track kind="captions" src="talk.en.vtt" srclang="en" label="English" default />
 *   </ruby-video>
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
    '[attr.data-controls]': 'controls() ? "" : null',
    '[attr.data-idle]': 'idle() ? "" : null',
    '(pointermove)': 'wake()',
    '(pointerdown)': 'wake()',
    '(pointerleave)': 'leave($event)',
    '(focusin)': 'wake()',
    '(document:fullscreenchange)': 'full.set(isFull())',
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
        (click)="controls() && onVideoClick()"
        (play)="playing.set(true); wake()"
        (pause)="playing.set(false); idle.set(false)"
        (ended)="finished.emit()"
        (error)="onError($event)"
        (timeupdate)="time.set(video.currentTime)"
        (durationchange)="setDuration(video.duration)"
        (emptied)="time.set(0); duration.set(0)"
        (volumechange)="muted.set(video.muted)"
      >
        <ng-content select="track" />
      </video>
      @if (controls()) {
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
            (click)="muted.set(!muted())"
          ></button>
          <button
            rubyIconButton
            round
            size="sm"
            [icon]="full() ? exitFullIcon : fullIcon"
            [aria-label]="full() ? labels.exitFullScreen : labels.fullScreen"
            (click)="fullscreen()"
          ></button>
        </div>
      }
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
  readonly loop = input(injectRubyDefaults('video').loop ?? true, {
    transform: booleanAttribute,
  });

  /** Whether the video plays. Set it to play or pause; a play the browser blocks turns it back off. */
  readonly playing = model(false);
  /** Whether the sound is off. Browsers only start a video by themselves while it is muted. */
  readonly muted = model(true);
  /** Shows the control pill and lets a click on the picture play and pause. */
  readonly controls = input(injectRubyDefaults('video').controls ?? true, {
    transform: booleanAttribute,
  });
  /** Milliseconds of rest before the controls of a playing video fade. */
  readonly idleDelay = input(injectRubyDefaults('video').idleDelay ?? IDLE, {
    transform: numberAttribute,
  });
  /** The video file could not load or play. */
  readonly errored = output<Event>();
  /** The video reached its end without looping. */
  readonly finished = output<void>();

  protected readonly time = signal(0);
  protected readonly duration = signal(0);
  protected readonly idle = signal(false);
  protected readonly full = signal(false);
  /** Arrow keys seek after a click focused the thumb: the slider still counts it as pointer focus. */
  protected readonly keyed = signal(false);
  protected readonly clock = clock;
  protected readonly playIcon = rubyPlay;
  protected readonly pauseIcon = rubyPause;
  protected readonly soundIcon = rubyVolume2;
  protected readonly mutedIcon = rubyVolumeX;
  protected readonly fullIcon = rubyMaximize2;
  protected readonly exitFullIcon = rubyMinimize2;
  private readonly videoRef = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private starting: Promise<void> | null = null;
  /**
   * A touch screen has no pointer to rest, so the controls come back only on a tap. The first tap
   * on a playing, idle video shows them instead of pausing it.
   */
  protected tapWakes = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    // The element is the truth: its play and pause events write `playing` back, so this only acts
    // when the binding and the element disagree.
    afterRenderEffect(() => {
      const wanted = this.playing();
      const v = this.videoRef().nativeElement;
      untracked(() => {
        if (wanted && v.paused) {
          this.play(v);
        } else if (!wanted && !v.paused) {
          this.pause(v);
        }
      });
    });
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

  /**
   * Plays or pauses right away. WebKit allows playback with sound only from a call made inside the
   * user's gesture, so a click calls `play()` here instead of waiting for the binding's effect.
   */
  toggle(): void {
    const v = this.videoRef().nativeElement;
    if (v.paused) {
      this.playing.set(true);
      this.play(v);
    } else {
      this.playing.set(false);
      this.pause(v);
    }
  }

  /** Starts playback once; while a start is pending, a second request does not call `play()` again. */
  private play(v: HTMLVideoElement): void {
    if (this.starting) {
      return;
    }
    const start: Promise<void> = v
      .play()
      .catch(() => {
        // A pause rejects a pending start too; a newer start has already unpaused the video.
        if (v.paused) {
          this.playing.set(false);
        }
      })
      .finally(() => {
        if (this.starting === start) {
          this.starting = null;
        }
      });
    this.starting = start;
  }

  /** A pause ends any pending start, so the next play request calls `play()` again. */
  private pause(v: HTMLVideoElement): void {
    this.starting = null;
    v.pause();
  }

  protected onError(event: Event): void {
    this.playing.set(false);
    this.errored.emit(event);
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
    if (this.isFull()) {
      this.host.ownerDocument.exitFullscreen().catch(() => undefined);
      return;
    }
    host.requestFullscreen?.().catch(() => undefined);
  }

  protected isFull(): boolean {
    return this.host.ownerDocument.fullscreenElement === this.host;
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
        () => this.keyboardInside() || this.idle.set(true),
        idleMs(this.idleDelay()),
      );
    }
  }

  /** The controls go with the pointer. A lifted finger also "leaves", but it has only just tapped. */
  protected leave(event: PointerEvent): void {
    if (event.pointerType !== 'touch' && this.playing() && !this.keyboardInside()) {
      this.idle.set(true);
    }
  }

  private keyboardInside(): boolean {
    return this.host.matches(':has(:focus-visible, [data-keyed])');
  }
}
