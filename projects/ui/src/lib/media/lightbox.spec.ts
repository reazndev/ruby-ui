import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { RubyLightboxImports } from './lightbox';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

@Component({
  imports: [RubyLightboxImports],
  template: `
    <div
      rubyLightboxGroup
      [(rubyLightboxGroupIndex)]="open"
    >
      <button
        rubyLightbox="/dunes-full.jpg"
        aria-label="Open dunes"
      >
        <img
          src="/dunes.jpg"
          alt="Dunes"
        />
      </button>
      <button
        rubyLightbox="/tour.mp4"
        rubyLightboxKind="video"
        aria-label="Play tour"
      >
        <img
          src="/tour.jpg"
          alt="Product tour"
        />
      </button>
      <ng-template
        rubyLightboxActions
        let-src
        let-index="index"
        ><a
          class="download"
          [href]="src"
          [attr.data-index]="index"
          download
          >Download</a
        ></ng-template
      >
    </div>
  `,
})
class LightboxHost {
  readonly open = signal<number | null>(null);
}

const viewer = () => document.querySelector('ruby-lightbox-view');

async function render() {
  const fixture = TestBed.createComponent(LightboxHost);
  TestBed.inject(RubyMotion).setSpeed(0);
  fixture.detectChanges();
  await fixture.whenStable();
  return { fixture, app: fixture.componentInstance };
}

describe('Lightbox group', () => {
  afterEach(() => document.querySelectorAll('ruby-lightbox-view').forEach((el) => el.remove()));

  it('opens, pages and closes from the bound index', async () => {
    const { fixture, app } = await render();
    app.open.set(0);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(viewer()?.querySelector('img.ruby-lightbox-img')?.getAttribute('src')).toBe(
      '/dunes-full.jpg',
    );
    expect(viewer()?.querySelector('.download')?.getAttribute('href')).toBe('/dunes-full.jpg');
    // The thumbnail's picture stands in until the full-size file has loaded.
    expect(viewer()?.querySelector('.ruby-lightbox-preview')?.getAttribute('src')).toContain(
      '/dunes.jpg',
    );

    app.open.set(1);
    fixture.detectChanges();
    await fixture.whenStable();
    const video = viewer()?.querySelector('ruby-video video');
    expect(video?.getAttribute('src')).toBe('/tour.mp4');
    expect(video?.getAttribute('poster')).toContain('/tour.jpg');
    expect(viewer()?.querySelector('.download')?.getAttribute('data-index')).toBe('1');

    app.open.set(null);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(viewer()?.hasAttribute('data-exit') ?? true).toBe(true);
  });

  it('writes the index back when a thumbnail opens the viewer', async () => {
    const { fixture, app } = await render();
    const host = fixtureHost(fixture);
    document.body.append(host);
    host.querySelectorAll('button')[1].click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(app.open()).toBe(1);
  });
});
