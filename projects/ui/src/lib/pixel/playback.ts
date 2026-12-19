import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';

import { RubyIconButton } from '../actions';
import { RubyMotion } from '../foundations/motion/motion';
import { rubyPause, rubyPlay } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

/**
 * The pause button a pixel effect puts over a video source (WCAG 2.2.2: moving content that runs
 * longer than 5s needs a way to stop it). At Instant the video holds its current frame until the
 * user presses play; a video the user paused stays paused when the speed changes.
 * Created by `hostPixelEffect`; not used in templates.
 */
@Component({
  selector: 'ruby-pixel-playback',
  imports: [RubyIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      position: absolute;
      right: 8px;
      bottom: 8px;
      z-index: 1;
    }
  `,
  template: `
    <button
      rubyIconButton
      round
      size="sm"
      variant="float"
      [icon]="playing() ? pauseIcon : playIcon"
      [aria-label]="playing() ? labels.pauseVideo : labels.playVideo"
      (click)="toggle()"
    ></button>
  `,
})
export class RubyPixelPlayback {
  protected readonly labels = injectRubyLabels();
  readonly video = input.required<HTMLVideoElement>();

  protected readonly playing = signal(false);
  protected readonly playIcon = rubyPlay;
  protected readonly pauseIcon = rubyPause;
  private userPaused = false;

  constructor() {
    const motion = inject(RubyMotion);
    effect((onCleanup) => {
      const video = this.video();
      const sync = () => this.playing.set(!video.paused);
      video.addEventListener('play', sync);
      video.addEventListener('pause', sync);
      sync();
      onCleanup(() => {
        video.removeEventListener('play', sync);
        video.removeEventListener('pause', sync);
      });
    });
    effect(() => {
      const video = this.video();
      if (motion.instant()) {
        video.pause();
      } else if (!this.userPaused && video.autoplay) {
        void video.play().catch(() => {
          /* Browsers can deny autoplay until the user interacts. */
        });
      }
    });
  }

  protected toggle(): void {
    const video = this.video();
    this.userPaused = !video.paused;
    if (video.paused) {
      void video.play().catch(() => {
        /* Browsers can deny autoplay until the user interacts. */
      });
    } else {
      video.pause();
    }
  }
}
