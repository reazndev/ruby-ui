import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RubyHoverExpandGallery } from './hover-expand-gallery';
import { fixtureHost } from '../../../fixture-host';
import { RubyGalleryCaption, RubyGalleryMedia } from '../expand-gallery/expand-gallery';

const photos = [
  { src: 'ridge.jpg', alt: 'Dolomite ridge', label: '# 01' },
  { src: 'lake.jpg', alt: 'Glacier lake' },
  { src: 'forest.jpg', alt: 'Pines in fog' },
];

@Component({
  imports: [RubyHoverExpandGallery, RubyGalleryCaption],
  template: `
    <ruby-hover-expand-gallery [items]="photos">
      <ng-template
        rubyGalleryCaption
        let-item
        let-index="index"
        let-active="active"
        >{{ index }}:{{ item.alt }}:{{ active }}</ng-template
      >
    </ruby-hover-expand-gallery>
  `,
})
class CaptionHost {
  readonly photos = photos;
}

@Component({
  imports: [RubyHoverExpandGallery, RubyGalleryMedia],
  template: `
    <ruby-hover-expand-gallery [items]="photos">
      <ng-template
        rubyGalleryMedia
        let-item
        let-index="index"
        ><i class="mine">{{ index }}:{{ item.src }}</i></ng-template
      >
    </ruby-hover-expand-gallery>
  `,
})
class MediaHost {
  readonly photos = photos;
}

function render(items = photos) {
  const fixture = TestBed.createComponent(RubyHoverExpandGallery);
  fixture.componentRef.setInput('items', items);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const buttons = [...host.querySelectorAll('button')];
  const current = () => host.querySelector('[aria-current="true"]')?.getAttribute('aria-label');
  return { fixture, buttons, current };
}

describe('Hover expand gallery', () => {
  it('starts on the second image and selects a tile without opening a destination', () => {
    const { fixture, buttons, current } = render();
    expect(current()).toBe('Glacier lake');
    buttons[2].click();
    fixture.detectChanges();
    expect(current()).toBe('Pines in fog');
    expect(fixture.componentInstance.active()).toBe(2);
    expect(buttons[2].textContent.trim()).toBe('# 03');
  });

  it('responds to programmatic selection and falls back to the first image for invalid indexes', () => {
    const { fixture, current } = render();
    fixture.componentRef.setInput('active', 0);
    fixture.detectChanges();
    expect(current()).toBe('Dolomite ridge');
    fixture.componentRef.setInput('active', 8);
    fixture.detectChanges();
    expect(current()).toBe('Dolomite ridge');
  });

  it('supports one image and an empty list', () => {
    const { fixture, current } = render(photos.slice(0, 1));
    expect(current()).toBe('Dolomite ridge');
    fixture.componentRef.setInput('items', []);
    fixture.detectChanges();
    expect(current()).toBeUndefined();
  });

  it('fills each caption with the shared template and keeps alt as the name', () => {
    const fixture = TestBed.createComponent(CaptionHost);
    fixture.detectChanges();
    const host = fixtureHost(fixture);
    const captions = [...host.querySelectorAll('.caption')].map((c) => c.textContent);
    expect(captions).toEqual([
      '0:Dolomite ridge:false',
      '1:Glacier lake:true',
      '2:Pines in fog:false',
    ]);
    expect(host.querySelector('[aria-current="true"]')?.getAttribute('aria-label')).toBe(
      'Glacier lake',
    );
  });

  it('replaces each photo with the media template inside the clipped frame', () => {
    const fixture = TestBed.createComponent(MediaHost);
    fixture.detectChanges();
    const host = fixtureHost(fixture);
    expect(host.querySelector('.media img')).toBeNull();
    expect([...host.querySelectorAll('.media .art .mine')].map((m) => m.textContent)).toEqual([
      '0:ridge.jpg',
      '1:lake.jpg',
      '2:forest.jpg',
    ]);
  });
});
