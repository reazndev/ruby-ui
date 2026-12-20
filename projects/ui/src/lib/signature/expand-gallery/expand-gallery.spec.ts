import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RubyExpandGallery, RubyGalleryCaption, RubyGalleryMedia } from './expand-gallery';
import { fixtureHost } from '../../../fixture-host';

const covers = [
  { src: 'orb.jpg', alt: 'Ruby orb', label: 'Orb' },
  { src: 'ring.jpg', alt: 'Ruby ring' },
];

@Component({
  imports: [RubyExpandGallery, RubyGalleryCaption],
  template: `
    <ruby-expand-gallery [items]="covers">
      @if (custom()) {
        <ng-template
          rubyGalleryCaption
          let-item
          let-index="index"
          let-active="active"
          >{{ index }}:{{ item.alt }}:{{ active }}</ng-template
        >
      }
    </ruby-expand-gallery>
  `,
})
class GalleryHost {
  readonly covers = covers;
  readonly custom = signal(true);
}

@Component({
  imports: [RubyExpandGallery, RubyGalleryMedia],
  template: `
    <ruby-expand-gallery [items]="covers">
      <ng-template
        rubyGalleryMedia
        let-item
        let-active="active"
        ><i class="mine">{{ item.src }}:{{ active }}</i></ng-template
      >
    </ruby-expand-gallery>
  `,
})
class MediaHost {
  readonly covers = covers;
}

function render(custom: boolean) {
  const fixture = TestBed.createComponent(GalleryHost);
  fixture.componentInstance.custom.set(custom);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const labels = () => [...host.querySelectorAll('.label')].map((label) => label.textContent);
  const buttons = [...host.querySelectorAll('button')];
  return { fixture, labels, buttons };
}

describe('Expand gallery caption', () => {
  it('shows the label or the number without a template', () => {
    expect(render(false).labels()).toEqual(['Orb', '02']);
  });

  it('fills each caption with the template and keeps alt as the name', () => {
    const { fixture, labels, buttons } = render(true);
    expect(labels()).toEqual(['0:Ruby orb:true', '1:Ruby ring:false']);
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
      'Ruby orb',
      'Ruby ring',
    ]);
    buttons[1].click();
    fixture.detectChanges();
    expect(labels()).toEqual(['0:Ruby orb:false', '1:Ruby ring:true']);
  });
});

describe('Expand gallery media', () => {
  it('replaces each photo with the template and keeps the strip as the named button', () => {
    const fixture = TestBed.createComponent(MediaHost);
    fixture.detectChanges();
    const host = fixtureHost(fixture);
    expect(host.querySelector('.strip img')).toBeNull();
    const strips = [...host.querySelectorAll('button.strip')];
    expect(
      strips.map((s) => s.querySelector('.art[aria-hidden="true"] .mine')?.textContent),
    ).toEqual(['orb.jpg:true', 'ring.jpg:false']);
    expect(strips.map((s) => s.getAttribute('aria-label'))).toEqual(['Ruby orb', 'Ruby ring']);
  });
});
