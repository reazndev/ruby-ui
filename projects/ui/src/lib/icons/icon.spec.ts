import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { decodeStrokes, type RubyIconData } from './format';
import { RubyIcon } from './icon';
import { rubyCheck, rubyEyeOff } from './icons';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-icon
    [icon]="icon()"
    set="lucide"
  />`,
})
class Host {
  readonly icon = signal<RubyIconData>(rubyCheck);
}

const strokes = (icon: RubyIconData) => decodeStrokes(icon.lucide!.data).length;

describe('RubyIcon', () => {
  it('draws one path per stroke of the icon at rest', () => {
    // At Instant the icon swaps without a morph.
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const paths = () => [...fixtureHost(fixture).querySelectorAll('ruby-icon path')];

    expect(paths()).toHaveLength(strokes(rubyCheck));
    expect(
      paths().every((p) => Boolean(p.getAttribute('d')) && p.getAttribute('pathLength') === '1'),
    ).toBe(true);

    fixture.componentInstance.icon.set(rubyEyeOff);
    fixture.detectChanges();
    expect(paths()).toHaveLength(strokes(rubyEyeOff));

    fixture.componentInstance.icon.set(rubyCheck);
    fixture.detectChanges();
    expect(paths()).toHaveLength(strokes(rubyCheck));
  });
});
