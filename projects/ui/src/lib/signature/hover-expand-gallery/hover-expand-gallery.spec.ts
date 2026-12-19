import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RubyHoverExpandGallery } from './hover-expand-gallery';
import { fixtureHost } from '../../../fixture-host';

const photos = [
  { src: 'ridge.jpg', alt: 'Dolomite ridge', label: '# 01' },
  { src: 'lake.jpg', alt: 'Glacier lake' },
  { src: 'forest.jpg', alt: 'Pines in fog' },
];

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
});
