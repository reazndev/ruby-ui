import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RubySlidingNumber } from './sliding-number';
import { fixtureHost } from '../../fixture-host';
import { RubyConfig } from '../foundations/config/config';

describe('RubySlidingNumber', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('rolls to the formatted digits on initial render, updates and numbering system changes', () => {
    expect.hasAssertions();
    const fixture = TestBed.createComponent(RubySlidingNumber);
    const host: HTMLElement = fixtureHost(fixture);
    fixture.componentRef.setInput('direction', 0);
    for (const locale of ['ar-AE-u-nu-arab', 'fa-IR', 'bn-BD', 'en-u-nu-mathbold', 'en']) {
      fixture.componentRef.setInput('locale', locale);
      for (const value of [1234.5, 9876.5]) {
        fixture.componentRef.setInput('value', value);
        fixture.detectChanges();
        const visible = Array.from(
          host.querySelectorAll<HTMLElement>('.ruby-num-strip'),
          (strip) => {
            const position = strip.style.transform.match(/-(\d+)/);
            expect(position).toBeTruthy();
            return strip.textContent.split('\n')[Number(position![1])];
          },
        );
        const expected = new Intl.NumberFormat(locale).format(value).match(/\p{Nd}/gu);
        expect(visible).toEqual(expected);
      }
    }
  });

  it('rolls a negative number the short way, in the direction its digits change', () => {
    const fixture = TestBed.createComponent(RubySlidingNumber);
    const host: HTMLElement = fixtureHost(fixture);
    const position = () =>
      Number(
        host.querySelector<HTMLElement>('.ruby-num-strip')!.style.transform.match(/-([\d.]+)/)![1],
      );
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', () => 0);
    fixture.componentRef.setInput('announce', false);
    fixture.componentRef.setInput('value', -5);
    fixture.detectChanges();
    fixture.componentRef.setInput('value', -4);
    fixture.detectChanges();
    expect(position()).toBe(15);

    // Interrupting mid-roll draws the column where it has got to: between 5 and 4.
    now = 60;
    fixture.componentRef.setInput('value', -3);
    fixture.detectChanges();
    expect(position()).toBeGreaterThan(14);
    expect(position()).toBeLessThan(15);
  });

  it("follows the app's locale unless the locale input names one", async () => {
    const fixture = TestBed.createComponent(RubySlidingNumber);
    const host: HTMLElement = fixtureHost(fixture);
    fixture.componentRef.setInput('value', 1234.5);
    fixture.detectChanges();
    const label = () => host.querySelector('.ruby-sr-only')!.textContent;
    expect(label()).toBe('1,234.5');

    TestBed.inject(RubyConfig).setLocale('de-DE');
    await TestBed.inject(ApplicationRef).whenStable();
    fixture.detectChanges();
    expect(label()).toBe('1.234,5');

    fixture.componentRef.setInput('locale', 'en-US');
    fixture.detectChanges();
    expect(label()).toBe('1,234.5');
  });
});
