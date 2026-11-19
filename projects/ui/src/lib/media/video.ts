import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { NgpSlider, NgpSliderRange, NgpSliderThumb, NgpSliderTrack } from 'ng-primitives/slider';
import { RuIconButton } from '../actions/button';
import { ShapeKind, rectShape } from '../foundations/shape/kinds';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { ruMaximize2, ruPause, ruPlay, ruVolume2, ruVolumeX } from '../icons/icons';
import { RuAspectFrame } from '../layout/aspect-frame';
import { cornerNotchShape } from '../layout/kinds';

/**
 * - `pill`: play, a scrubber, time, sound and full screen on a +2 pill that floats over the
 *   bottom and fades away while the video plays and the pointer rests.
 * - `corner`: one ruby play button in a notch cut from the bottom-left corner, and a thin
 *   scrubber along the bottom edge.
 */
export type RuVideoVariant = 'pill' | 'corner';

const bottomLeftNotch = cornerNotchShape('bottom-left');

/** Idle time (ms) before the controls of a playing video fade. */
const IDLE = 1800;

const clock = (s: number) => {
  const t = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/**
 * A video with a poster and minimal controls. The play button morphs between play and pause.
 * Clicking the picture plays and pauses; the scrubber is an ng-primitives slider (arrow keys seek).
 *
 *   <ru-video src="clip.webm" poster="clip.jpg" label="Product tour" ratio="16/10" />
 */
@Component({
  selector: 'ru-video',
  imports: [NgTemplateOutlet, RuAspectFrame, RuIconButton, RuShape, RuLayer, NgpSlider, NgpSliderTrack, NgpSliderRange, NgpSliderThumb],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-video',
    '[attr.data-variant]': 'variant()',
    '[attr.data-playing]': 'playing() ? "" : null',
    '[attr.data-idle]': 'idle() ? "" : null',
    '(pointermove)': 'wake()',
    '(pointerleave)': 'playing() && idle.set(true)',
    '(focusin)': 'wake()',
  },
  template: `
    <ru-aspect-frame [ratio]="ratio()" [shape]="frameKind()" [shapeTarget]="corner()?.nativeElement">
      <video
        #video
        [src]="src()"
        [poster]="poster()"
        [muted]="muted()"
        [loop]="loop()"
        playsinline
        preload="metadata"
        [attr.aria-label]="label()"
        (click)="toggle()"
        (play)="playing.set(true); wake()"
        (pause)="playing.set(false); idle.set(false)"
        (timeupdate)="time.set(video.currentTime)"
        (loadedmetadata)="duration.set(video.duration)"
        (volumechange)="muted.set(video.muted)"
      ></video>
      @if (variant() === 'pill') {
        <div class="ru-video-pill" ruShape ruLayer="2">
          <button ruIconButton round size="sm" [icon]="playing() ? pauseIcon : playIcon" [aria-label]="playing() ? 'Pause' : 'Play'" (click)="toggle()"></button>
          <ng-container *ngTemplateOutlet="scrub" />
          <span class="ru-video-time">{{ clock(time()) }}<span> / {{ clock(duration()) }}</span></span>
          <button ruIconButton round size="sm" [icon]="muted() ? mutedIcon : soundIcon" [aria-label]="muted() ? 'Unmute' : 'Mute'" (click)="video.muted = !video.muted"></button>
          <button ruIconButton round size="sm" [icon]="fullIcon" aria-label="Full screen" (click)="fullscreen()"></button>
        </div>
      } @else {
        <div class="ru-video-edge"><ng-container *ngTemplateOutlet="scrub" /></div>
      }
      @if (variant() === 'corner') {
        <span #corner ruFrameAction class="ru-video-corner">
          <button ruIconButton round variant="primary" [icon]="playing() ? pauseIcon : playIcon" [aria-label]="playing() ? 'Pause' : 'Play'" (click)="toggle()"></button>
        </span>
      }
    </ru-aspect-frame>

    <ng-template #scrub>
      <div
        class="ru-video-scrub"
        ngpSlider
        [ngpSliderValue]="time()"
        [ngpSliderMax]="duration() || 1"
        ngpSliderStep="0.1"
        (ngpSliderValueChange)="seek($event)"
      >
        <div class="ru-video-track" ngpSliderTrack>
          <div class="ru-video-fill" ngpSliderRange></div>
          <span class="ru-video-thumb" ngpSliderThumb aria-label="Seek" [attr.aria-valuetext]="clock(time())"></span>
        </div>
      </div>
    </ng-template>
  `,
  styleUrl: './video.scss',
})
export class RuVideo {
  readonly src = input.required<string>();
  readonly poster = input<string>('');
  /** Accessible name of the video. */
  readonly label = input.required<string>();
  readonly ratio = input<string | number>('16/9');
  readonly variant = input<RuVideoVariant>('pill');
  readonly loop = input(true, { transform: booleanAttribute });

  readonly playing = signal(false);
  readonly muted = signal(true);
  protected readonly time = signal(0);
  protected readonly duration = signal(0);
  protected readonly idle = signal(false);
  protected readonly clock = clock;
  protected readonly playIcon = ruPlay;
  protected readonly pauseIcon = ruPause;
  protected readonly soundIcon = ruVolume2;
  protected readonly mutedIcon = ruVolumeX;
  protected readonly fullIcon = ruMaximize2;
  protected readonly corner = viewChild<ElementRef<HTMLElement>>('corner');
  protected readonly frameKind = computed<ShapeKind>(() => (this.variant() === 'corner' ? bottomLeftNotch : rectShape));
  private readonly videoRef = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  toggle(): void {
    const v = this.videoRef().nativeElement;
    if (v.paused) v.play().catch(() => this.playing.set(false));
    else v.pause();
  }

  protected seek(t: number): void {
    this.videoRef().nativeElement.currentTime = t;
    this.time.set(t);
  }

  protected fullscreen(): void {
    this.host.requestFullscreen?.().catch(() => undefined);
  }

  /** Shows the controls; while playing they fade again after a rest. */
  protected wake(): void {
    this.idle.set(false);
    clearTimeout(this.timer);
    if (this.playing()) this.timer = setTimeout(() => this.host.matches(':focus-within') || this.idle.set(true), IDLE);
  }
}
