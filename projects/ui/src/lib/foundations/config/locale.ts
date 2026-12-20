import { inject, Injectable, LOCALE_ID, type Signal, signal } from '@angular/core';

import type { RubyLabels } from './labels';
import { RUBY_LABELS_OVERRIDE } from './tokens';

/**
 * @internal The app's live locale and app-wide labels, changed through `RubyConfig`. It lives in
 * the app's root injector, so two server requests never share one. It holds only the app's own
 * labels, so the English set stays out of apps that never show a label.
 */
@Injectable({ providedIn: 'root' })
export class RubyLocaleState {
  readonly locale = signal(inject(LOCALE_ID));
  readonly labels = signal<Partial<RubyLabels>>(inject(RUBY_LABELS_OVERRIDE));
}

/**
 * @internal The locale numbers and dates use: Angular's `LOCALE_ID` until the app calls
 * `RubyConfig.setLocale`. Read it in a `computed` or a template so formatted text follows a change.
 *
 *   private readonly locale = injectRubyLocale();
 *   protected readonly title = computed(() => rubyDateFormat(this.locale(), MONTH).format(this.month()));
 */
export function injectRubyLocale(): Signal<string> {
  return inject(RubyLocaleState).locale.asReadonly();
}

// Formatters are immutable and depend only on their locale and options, so one cache serves every
// app on the page and every server request.
const dateFormats = new Map<string, Intl.DateTimeFormat>();
const numberFormats = new Map<string, Intl.NumberFormat>();

function cached<Format>(
  cache: Map<string, Format>,
  locale: string,
  options: object,
  create: () => Format,
): Format {
  const key = `${locale}|${JSON.stringify(options)}`;
  const hit = cache.get(key);
  if (hit !== undefined) {
    return hit;
  }
  const format = create();
  cache.set(key, format);
  return format;
}

/** @internal A shared `Intl.DateTimeFormat` for this locale and these options. */
export function rubyDateFormat(
  locale: string,
  options: Intl.DateTimeFormatOptions = {},
): Intl.DateTimeFormat {
  return cached(dateFormats, locale, options, () => new Intl.DateTimeFormat(locale, options));
}

/** @internal A shared `Intl.NumberFormat` for this locale and these options. */
export function rubyNumberFormat(
  locale: string,
  options: Intl.NumberFormatOptions = {},
): Intl.NumberFormat {
  return cached(numberFormats, locale, options, () => new Intl.NumberFormat(locale, options));
}
