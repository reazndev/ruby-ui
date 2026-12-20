import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubyCheckbox } from './checkbox';
import { RubyRadioGroupImports } from './radio';
import { RubyRating } from './rating';
import { RubySegmentedImports } from './segmented';
import { RubySlider } from './slider';
import { RubySwitch } from './switch';
import { RubyToggleGroupImports } from './toggle-group';
import { fixtureHost } from '../../fixture-host';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

const key = (target: Element, name: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
  );

@Component({
  imports: [
    ReactiveFormsModule,
    RubyCheckbox,
    RubySwitch,
    RubyRadioGroupImports,
    RubySegmentedImports,
    RubyToggleGroupImports,
    RubySlider,
    RubyRating,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-checkbox
      [formControl]="terms"
      [indeterminate]="true"
      [readonly]="readonly()"
      >Terms</ruby-checkbox
    >
    <ruby-switch
      [formControl]="sync"
      [readonly]="readonly()"
      >Sync</ruby-switch
    >
    <ruby-radio-group
      [formControl]="plan"
      [readonly]="readonly()"
      aria-label="Plan"
    >
      <ruby-radio value="free">Free</ruby-radio>
      <ruby-radio value="pro">Pro</ruby-radio>
    </ruby-radio-group>
    <ruby-segmented
      [formControl]="range"
      [readonly]="readonly()"
      aria-label="Range"
    >
      <button rubyToggle="day">Day</button>
      <button rubyToggle="week">Week</button>
    </ruby-segmented>
    <ruby-toggle-group
      [formControl]="marks"
      [readonly]="readonly()"
      aria-label="Format"
    >
      <button rubyToggle="bold">Bold</button>
    </ruby-toggle-group>
    <ruby-slider
      [formControl]="volume"
      [readonly]="readonly()"
      label="Volume"
    />
    <ruby-rating
      [formControl]="score"
      [readonly]="readonly()"
      aria-label="Rating"
    />
  `,
})
class ReadonlyHost {
  readonly readonly = signal(true);
  readonly terms = new FormControl(false);
  readonly sync = new FormControl(true);
  readonly plan = new FormControl('free');
  readonly range = new FormControl('day');
  readonly marks = new FormControl<string[]>([]);
  readonly volume = new FormControl(40);
  readonly score = new FormControl(2);
}

function render() {
  const fixture = TestBed.createComponent(ReadonlyHost);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const find = (selector: string) => {
    const element = host.querySelector<HTMLElement>(selector);
    if (!element) {
      throw new Error(`Missing ${selector}`);
    }
    return element;
  };
  return { fixture, host: fixture.componentInstance, find };
}

it('keeps the value of read-only choice controls when the user acts on them', () => {
  expect.hasAssertions();
  const { fixture, host, find } = render();
  find('ruby-checkbox').click();
  key(find('ruby-checkbox'), ' ');
  find('ruby-switch').click();
  find('ruby-radio:last-of-type').click();
  find('ruby-segmented [rubyToggle="week"]').click();
  find('ruby-toggle-group [rubyToggle="bold"]').click();
  key(find('ruby-slider .thumb'), 'ArrowRight');
  key(find('ruby-rating'), 'ArrowRight');
  fixture.detectChanges();

  expect(host.terms.value).toBe(false);
  expect(find('ruby-checkbox').getAttribute('aria-checked')).toBe('mixed');
  expect(host.sync.value).toBe(true);
  expect(host.plan.value).toBe('free');
  expect(host.range.value).toBe('day');
  expect(host.marks.value).toEqual([]);
  expect(host.volume.value).toBe(40);
  expect(host.score.value).toBe(2);
  for (const control of [host.terms, host.sync, host.plan, host.range, host.marks, host.volume]) {
    expect(control.dirty).toBe(false);
  }
});

it('still takes form writes and edits again once it is no longer read-only', () => {
  const { fixture, host, find } = render();
  host.sync.setValue(false);
  host.volume.setValue(70);
  fixture.detectChanges();
  expect(find('ruby-switch').getAttribute('aria-checked')).toBe('false');
  expect(find('ruby-slider .thumb').getAttribute('aria-valuenow')).toBe('70');

  host.readonly.set(false);
  fixture.detectChanges();
  find('ruby-switch').click();
  find('ruby-checkbox').click();
  find('ruby-radio:last-of-type').click();
  find('ruby-segmented [rubyToggle="week"]').click();
  find('ruby-toggle-group [rubyToggle="bold"]').click();
  key(find('ruby-slider .thumb'), 'ArrowRight');
  key(find('ruby-rating'), 'ArrowRight');
  fixture.detectChanges();
  expect(host.sync.value).toBe(true);
  expect(host.terms.value).toBe(true);
  expect(host.plan.value).toBe('pro');
  expect(host.range.value).toBe('week');
  expect(host.marks.value).toEqual(['bold']);
  expect(host.volume.value).toBe(71);
  expect(host.score.value).toBe(3);
});

it('announces read-only on the element that has the role and stays focusable', () => {
  expect.hasAssertions();
  const { fixture, find } = render();
  for (const selector of ['ruby-checkbox', 'ruby-switch', 'ruby-radio-group', 'ruby-segmented']) {
    expect(find(selector).getAttribute('aria-readonly')).toBe('true');
    expect(find(selector).hasAttribute('data-readonly')).toBe(true);
  }
  expect(find('ruby-slider .thumb').getAttribute('aria-readonly')).toBe('true');
  expect(find('ruby-slider').hasAttribute('aria-readonly')).toBe(false);
  expect(find('ruby-rating').getAttribute('aria-readonly')).toBe('true');
  // A group role has no read-only state.
  expect(find('ruby-toggle-group').hasAttribute('aria-readonly')).toBe(false);
  expect(find('ruby-radio').hasAttribute('data-readonly')).toBe(true);
  expect(find('ruby-checkbox').getAttribute('tabindex')).toBe('0');
  expect(find('ruby-switch').getAttribute('tabindex')).toBe('0');

  fixture.componentInstance.readonly.set(false);
  fixture.detectChanges();
  expect(find('ruby-checkbox').hasAttribute('aria-readonly')).toBe(false);
  expect(find('ruby-checkbox').hasAttribute('data-readonly')).toBe(false);
});
