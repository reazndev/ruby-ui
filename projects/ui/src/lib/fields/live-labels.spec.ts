import { ApplicationRef, ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RubyField } from './field';
import { RubyNumberField } from './number-field';
import { RubyOtp } from './otp';
import { RubyPassword, RubyPasswordInput, RubyPasswordToggle } from './password';
import { fixtureHost } from '../../fixture-host';
import { RubySpinner } from '../actions/spinner';
import { RubyChip } from '../display/chip';
import { RubyConfig } from '../foundations/config/config';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyCompare } from '../media/compare';

@Component({
  selector: 'ruby-test-host',
  imports: [
    RubySpinner,
    RubyChip,
    RubyOtp,
    RubyCompare,
    RubyNumberField,
    RubyPassword,
    RubyPasswordToggle,
    RubyPasswordInput,
    RubyField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-spinner class="default" />
    <ruby-spinner
      class="own"
      label="Saving"
    />
    <ruby-spinner
      class="empty"
      label=""
    />
    <ruby-chip removable>Design</ruby-chip>
    <ruby-otp />
    <ruby-compare
      ><img
        src="a.png"
        alt="" /><img
        src="b.png"
        alt=""
    /></ruby-compare>
    <ruby-number-field aria-label="Seats" />
    <ruby-field rubyPassword>
      <input
        rubyPasswordInput
        type="password"
        aria-label="Password"
      />
      <button rubyPasswordToggle></button>
    </ruby-field>
  `,
})
class Host {}

function render(): HTMLElement {
  // jsdom has no Web Animations; at Instant nothing animates.
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  return fixtureHost(fixture);
}

async function settle(): Promise<void> {
  await TestBed.inject(ApplicationRef).whenStable();
  TestBed.inject(ApplicationRef).tick();
}

const label = (host: HTMLElement, selector: string) =>
  host.querySelector(selector)?.getAttribute('aria-label');

describe('Label defaults on a mounted page', () => {
  it('follow setLabels and keep explicit values, empty included', async () => {
    const host = render();
    expect(label(host, '.default')).toBe('Loading');
    expect(label(host, '.ruby-chip-x')).toBe('Remove');

    TestBed.inject(RubyConfig).setLabels({
      loading: 'Lädt',
      remove: 'Entfernen',
      oneTimeCode: 'Einmalcode',
      compare: 'Vergleichen',
      decrease: 'Weniger',
      passwordShow: 'Zeigen',
    });
    await settle();

    expect(label(host, '.default')).toBe('Lädt');
    expect(label(host, '.own')).toBe('Saving');
    expect(label(host, '.empty')).toBe('');
    expect(label(host, '.ruby-chip-x')).toBe('Entfernen');
    expect(label(host, 'ruby-otp input')).toBe('Einmalcode');
    expect(label(host, 'ruby-compare [aria-label]')).toBe('Vergleichen');
    expect(label(host, '.ruby-nf-btn')).toBe('Weniger');
    expect(host.querySelector('[rubyPasswordToggle]')?.textContent).toContain('Zeigen');
  });
});

describe('Number field after setLocale', () => {
  it('reads the new separators at the next keystroke', async () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(RubyNumberField);
    fixture.componentRef.setInput('step', 0.01);
    fixture.detectChanges();
    const input = fixtureHost(fixture).querySelector<HTMLInputElement>('input')!;
    fixture.componentInstance.focus();
    const type = (data: string) =>
      input.dispatchEvent(
        new InputEvent('beforeinput', {
          bubbles: true,
          cancelable: true,
          inputType: 'insertText',
          data,
        }),
      );

    type('1,5');
    expect(input.value).toBe('15');
    input.value = '2.';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));

    TestBed.inject(RubyConfig).setLocale('de-DE');
    await settle();
    // Text typed before the switch stays; the comma is the decimal separator from now on.
    expect(input.value).toBe('2.');
    input.value = '';
    type('3,5');
    expect(Number(input.value)).toBe(3.5);
  });
});
