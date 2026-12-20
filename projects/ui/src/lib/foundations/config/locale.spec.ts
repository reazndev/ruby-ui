import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  LOCALE_ID,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { provideRuby, RubyConfig } from './config';
import { injectRubyLocale, rubyDateFormat, rubyNumberFormat } from './locale';
import { fixtureHost } from '../../../fixture-host';

afterEach(() => {
  document.documentElement.removeAttribute('data-ruby-appearance');
  document.head.querySelector('style#ruby-config')?.remove();
});

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ amount() }}`,
})
class Amount {
  private readonly locale = injectRubyLocale();
  protected readonly amount = computed(() => rubyNumberFormat(this.locale()).format(12345.6));
}

describe('Locale', () => {
  it("starts from Angular's LOCALE_ID", () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'de-CH' }] });
    expect(TestBed.runInInjectionContext(injectRubyLocale)()).toBe('de-CH');
    expect(TestBed.inject(RubyConfig).locale()).toBe('de-CH');
  });

  it('works without provideRuby', () => {
    expect(TestBed.runInInjectionContext(injectRubyLocale)()).toBe('en-US');
  });

  it('switches live and updates mounted components', async () => {
    TestBed.configureTestingModule({ providers: [provideRuby()] });
    const fixture = TestBed.createComponent(Amount);
    fixture.detectChanges();
    const host = fixtureHost(fixture);
    expect(host.textContent).toBe('12,345.6');

    TestBed.inject(RubyConfig).setLocale('de-DE');
    await TestBed.inject(ApplicationRef).whenStable();
    TestBed.inject(ApplicationRef).tick();
    expect(host.textContent).toBe('12.345,6');
  });

  it('stores the canonical tag and rejects an invalid one', () => {
    const config = TestBed.inject(RubyConfig);
    config.setLocale('DE-ch');
    expect(config.locale()).toBe('de-CH');
    expect(() => config.setLocale('not a locale')).toThrow(RangeError);
    expect(config.locale()).toBe('de-CH');
  });

  it('keeps each app injector apart, as server requests need', () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }] });
    TestBed.inject(RubyConfig).setLocale('it-IT');
    TestBed.resetTestingModule();
    expect(TestBed.runInInjectionContext(injectRubyLocale)()).toBe('en-US');
  });
});

describe('Labels in RubyConfig', () => {
  it('start from provideRuby and are replaced by setLabels', () => {
    TestBed.configureTestingModule({ providers: [provideRuby({ labels: { close: 'Zu' } })] });
    const config = TestBed.inject(RubyConfig);
    expect(config.labels()).toStrictEqual({ close: 'Zu' });
    config.setLabels({ save: 'Sichern' });
    expect(config.labels()).toStrictEqual({ save: 'Sichern' });
  });
});

describe('Formatters', () => {
  it('share one instance per locale and options', () => {
    expect(rubyNumberFormat('de-DE')).toBe(rubyNumberFormat('de-DE', {}));
    expect(rubyNumberFormat('de-DE')).not.toBe(rubyNumberFormat('fr-FR'));
    expect(rubyDateFormat('de-DE', { month: 'long' })).toBe(
      rubyDateFormat('de-DE', { month: 'long' }),
    );
    expect(rubyDateFormat('de-DE', { month: 'long' })).not.toBe(
      rubyDateFormat('de-DE', { month: 'short' }),
    );
  });
});
