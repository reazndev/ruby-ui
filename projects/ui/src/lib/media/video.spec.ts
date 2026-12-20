import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyVideo } from './video';
import { fixtureHost } from '../../fixture-host';

@Component({
  imports: [RubyVideo],
  template: `
    <ruby-video
      src="/clip.mp4"
      label="Tour"
      [controls]="controls()"
      [(playing)]="playing"
      [(muted)]="muted"
      (finished)="finished = finished + 1"
      (errored)="errors = errors + 1"
    >
      <track
        kind="captions"
        src="/clip.en.vtt"
        srclang="en"
        label="English"
      />
    </ruby-video>
  `,
})
class VideoHost {
  readonly playing = signal(false);
  readonly muted = signal(true);
  readonly controls = signal(true);
  finished = 0;
  errors = 0;
}

function render() {
  const fixture = TestBed.createComponent(VideoHost);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const video = host.querySelector('video');
  if (!(video instanceof HTMLVideoElement)) {
    throw new TypeError('Expected a video element');
  }
  return { fixture, host, video, app: fixture.componentInstance };
}

describe('Video player', () => {
  const spyPlay = () => vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  let play: ReturnType<typeof spyPlay>;
  beforeEach(() => {
    play = spyPlay();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  });
  afterEach(() => vi.restoreAllMocks());

  it('projects caption tracks into the video', () => {
    const { video } = render();
    expect(video.querySelector('track')?.getAttribute('srclang')).toBe('en');
  });

  it('plays when the binding turns on and writes element playback back', () => {
    const { fixture, video, app } = render();
    app.playing.set(true);
    fixture.detectChanges();
    expect(play).toHaveBeenCalledOnce();
    video.dispatchEvent(new Event('pause'));
    fixture.detectChanges();
    expect(app.playing()).toBe(false);
  });

  it('turns playing back off when the browser blocks playback', async () => {
    play.mockRejectedValue(new DOMException('blocked', 'NotAllowedError'));
    const { fixture, app } = render();
    app.playing.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(app.playing()).toBe(false);
  });

  it('calls play inside the click gesture, once, so unmuted playback starts in WebKit', () => {
    const { fixture, host, app } = render();
    app.muted.set(false);
    fixture.detectChanges();
    host.querySelector<HTMLButtonElement>('.ruby-video-pill button')?.click();
    expect(play).toHaveBeenCalledOnce();
    fixture.detectChanges();
    expect(play).toHaveBeenCalledOnce();
    expect(app.playing()).toBe(true);
  });

  it('turns playing back off when a clicked play is refused', async () => {
    play.mockRejectedValue(new DOMException('blocked', 'NotAllowedError'));
    const { fixture, video, app } = render();
    video.click();
    expect(play).toHaveBeenCalledOnce();
    await fixture.whenStable();
    expect(app.playing()).toBe(false);
  });

  it('binds muted both ways', () => {
    const { fixture, host, video, app } = render();
    expect(video.muted).toBe(true);
    app.muted.set(false);
    fixture.detectChanges();
    expect(video.muted).toBe(false);
    const sound = host.querySelectorAll<HTMLButtonElement>('.ruby-video-pill button')[1];
    sound.click();
    fixture.detectChanges();
    expect(app.muted()).toBe(true);
    expect(video.muted).toBe(true);
  });

  it('reports the end and errors', () => {
    const { fixture, video, app } = render();
    video.dispatchEvent(new Event('ended'));
    video.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(app.finished).toBe(1);
    expect(app.errors).toBe(1);
  });

  it('hides the controls and the picture click without controls', () => {
    const { fixture, host, video } = render();
    fixture.componentInstance.controls.set(false);
    fixture.detectChanges();
    expect(host.querySelector('.ruby-video-pill')).toBeNull();
    video.click();
    expect(play).not.toHaveBeenCalled();
  });
});
