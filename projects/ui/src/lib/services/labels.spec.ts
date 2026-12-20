import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  input,
  LOCALE_ID,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { injectLabelOr, injectRubyLabels, provideRubyLabels, RUBY_LABELS_EN } from './labels';
import { fixtureHost } from '../../fixture-host';
import { RubyChip } from '../display/chip';
import { RubySlidingNumber } from '../effects/sliding-number';
import { RubyTagInput } from '../extras/tag-input';
import { provideRuby, RubyConfig } from '../foundations/config/config';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyPagination } from '../navigation/pagination/pagination';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  selector: 'ruby-test-host',
  imports: [RubyPagination, RubyChip, RubyTagInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-pagination [pageCount]="3" />
    <ruby-chip
      class="default"
      removable
      >Design</ruby-chip
    >
    <ruby-chip
      class="own"
      removable
      removeLabel="Weg"
      >Design</ruby-chip
    >
    <ruby-tag-input
      [value]="['design']"
      aria-label="Tags"
    />
  `,
})
class Host {}

/** The same host with labels of its own on top of the app's. */
@Component({
  selector: 'ruby-test-child',
  imports: [RubyPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRubyLabels({ nextPage: 'Nächste Seite' })],
  template: `<ruby-pagination [pageCount]="3" />`,
})
class ChildHost {}

/** A component with an input that takes its default from a label, as the library's inputs do. */
@Component({
  selector: 'ruby-test-labelled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ text() }}`,
})
class Labelled {
  readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  protected readonly text = injectLabelOr(this.placeholderOverride, 'search');
}

@Component({
  imports: [Labelled],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-test-labelled class="default" /><ruby-test-labelled
      class="own"
      placeholder="Finden"
    />`,
})
class LabelledHost {}

/** Two hosts side by side: one under the app's labels, one with a key of its own. */
@Component({
  imports: [Host, ChildHost],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="app"><ruby-test-host /></div> <div class="sub"><ruby-test-child /></div>`,
})
class PageHost {}

function render<T>(type: new () => T): HTMLElement {
  // jsdom has no Web Animations; at Instant nothing animates.
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  return fixtureHost(fixture);
}

/** Runs change detection the way the app does after a signal write. */
async function settle(host: HTMLElement): Promise<HTMLElement> {
  await TestBed.inject(ApplicationRef).whenStable();
  TestBed.inject(ApplicationRef).tick();
  return host;
}

const label = (host: HTMLElement, selector: string) =>
  host.querySelector(selector)?.getAttribute('aria-label');

describe('Labels', () => {
  it('are English by default', () => {
    const host = render(Host);
    expect(TestBed.runInInjectionContext(injectRubyLabels)).toStrictEqual(RUBY_LABELS_EN);
    expect(label(host, '.ruby-page-step')).toBe('Previous page');
    expect(label(host, '.ruby-page[data-page="2"]')).toBe('Page 2');
    expect(label(host, '.default .ruby-chip-x')).toBe('Remove');
    expect(label(host, 'ruby-tag-input .ruby-chip-x')).toBe('Remove design');
  });

  describe('with provideRuby', () => {
    beforeEach(() =>
      TestBed.configureTestingModule({
        providers: [
          provideRuby({ labels: { previousPage: 'Vorherige Seite', remove: 'Entfernen' } }),
        ],
      }),
    );

    it('replaces the given labels and keeps English for the rest', () => {
      const host = render(Host);
      expect(label(host, '.ruby-page-step')).toBe('Vorherige Seite');
      expect(label(host, '.ruby-page-step:last-of-type')).toBe('Next page');
      expect(label(host, '.default .ruby-chip-x')).toBe('Entfernen');
    });

    it('lets an input on the instance win', () => {
      expect(label(render(Host), '.own .ruby-chip-x')).toBe('Weg');
    });

    it('lets provideRubyLabels on a subtree merge over them', () => {
      const host = render(ChildHost);
      expect(label(host, '.ruby-page-step')).toBe('Vorherige Seite');
      expect(label(host, '.ruby-page-step:last-of-type')).toBe('Nächste Seite');
    });
  });

  describe('with provideRubyLabels', () => {
    beforeEach(() =>
      TestBed.configureTestingModule({
        providers: [
          provideRubyLabels({
            previousPage: 'Vorherige Seite',
            page: (page) => `Seite ${page}`,
            remove: 'Entfernen',
            removeItem: (item) => `${item} entfernen`,
          }),
        ],
      }),
    );

    it('replaces the given labels and keeps English for the rest', () => {
      const host = render(Host);
      expect(label(host, '.ruby-page-step')).toBe('Vorherige Seite');
      expect(label(host, '.ruby-page-step:last-of-type')).toBe('Next page');
      expect(label(host, '.default .ruby-chip-x')).toBe('Entfernen');
    });

    it('renders a label that holds a value', () => {
      const host = render(Host);
      expect(label(host, '.ruby-page[data-page="2"]')).toBe('Seite 2');
      expect(label(host, 'ruby-tag-input .ruby-chip-x')).toBe('design entfernen');
    });

    it('lets an input on the instance win', () => {
      expect(label(render(Host), '.own .ruby-chip-x')).toBe('Weg');
    });

    it('merges a child injector over the app labels', () => {
      const host = render(ChildHost);
      expect(label(host, '.ruby-page-step')).toBe('Vorherige Seite');
      expect(label(host, '.ruby-page-step:last-of-type')).toBe('Nächste Seite');
    });
  });

  describe('changed live', () => {
    it('updates mounted components and keeps English for keys left out', async () => {
      TestBed.configureTestingModule({
        providers: [provideRuby({ labels: { previousPage: 'Vorherige Seite' } })],
      });
      const host = render(Host);
      TestBed.inject(RubyConfig).setLabels({ previousPage: 'Page précédente', remove: 'Retirer' });
      await settle(host);
      expect(label(host, '.ruby-page-step')).toBe('Page précédente');
      expect(label(host, '.ruby-page-step:last-of-type')).toBe('Next page');
      expect(label(host, '.default .ruby-chip-x')).toBe('Retirer');
      expect(label(host, '.own .ruby-chip-x')).toBe('Weg');

      TestBed.inject(RubyConfig).setLabels({});
      await settle(host);
      expect(label(host, '.ruby-page-step')).toBe('Previous page');
    });

    it('keeps the keys a subtree sets and lets the rest follow the app', async () => {
      const host = render(PageHost);
      TestBed.inject(RubyConfig).setLabels({
        previousPage: 'Vorherige Seite',
        nextPage: 'Weiter',
        page: (page) => `Seite ${page}`,
      });
      await settle(host);
      expect(label(host, '.app .ruby-page-step:last-of-type')).toBe('Weiter');
      expect(label(host, '.sub .ruby-page-step')).toBe('Vorherige Seite');
      expect(label(host, '.sub .ruby-page-step:last-of-type')).toBe('Nächste Seite');
      expect(label(host, '.sub .ruby-page[data-page="2"]')).toBe('Seite 2');
    });

    it('keeps root provideRubyLabels keys over the app labels', async () => {
      TestBed.configureTestingModule({ providers: [provideRubyLabels({ remove: 'Entfernen' })] });
      const host = render(Host);
      TestBed.inject(RubyConfig).setLabels({ remove: 'Retirer', previousPage: 'Page précédente' });
      await settle(host);
      expect(label(host, '.default .ruby-chip-x')).toBe('Entfernen');
      expect(label(host, '.ruby-page-step')).toBe('Page précédente');
    });

    it('updates label inputs unless the instance binds one', async () => {
      const host = render(LabelledHost);
      expect(host.querySelector('.default')?.textContent).toBe('Search');
      TestBed.inject(RubyConfig).setLabels({ search: 'Suchen' });
      await settle(host);
      expect(host.querySelector('.default')?.textContent).toBe('Suchen');
      expect(host.querySelector('.own')?.textContent).toBe('Finden');
    });

    it('returns the shown text when TypeScript reads a label input', () => {
      TestBed.inject(RubyMotion).setSpeed(0);
      const fixture = TestBed.createComponent(RubyChip);
      fixture.detectChanges();
      const chip = fixture.componentInstance;
      expect(chip.removeLabel()).toBe('Remove');
      TestBed.inject(RubyConfig).setLabels({ remove: 'Retirer' });
      expect(chip.removeLabel()).toBe('Retirer');
      fixture.componentRef.setInput('removeLabel', 'Weg');
      expect(chip.removeLabel()).toBe('Weg');
      fixture.componentRef.setInput('removeLabel', '');
      expect(chip.removeLabel()).toBe('');
      fixture.componentRef.setInput('removeLabel', undefined);
      expect(chip.removeLabel()).toBe('Retirer');
    });

    it("returns the sliding number's locale in effect", () => {
      TestBed.inject(RubyMotion).setSpeed(0);
      const fixture = TestBed.createComponent(RubySlidingNumber);
      fixture.componentRef.setInput('value', 1);
      fixture.detectChanges();
      const number = fixture.componentInstance;
      expect(number.locale()).toBe(TestBed.inject(LOCALE_ID));
      TestBed.inject(RubyConfig).setLocale('fr-CH');
      expect(number.locale()).toBe('fr-CH');
      fixture.componentRef.setInput('locale', 'de-CH');
      expect(number.locale()).toBe('de-CH');
      fixture.componentRef.setInput('locale', undefined);
      expect(number.locale()).toBe('fr-CH');
    });

    it('rejects writes to the labels object', () => {
      const labels = TestBed.runInInjectionContext(injectRubyLabels);
      expect(() => Reflect.set(labels, 'close', 'x')).not.toThrow();
      expect(Reflect.set(labels, 'close', 'x')).toBe(false);
      expect(labels.close).toBe('Close');
      expect(RUBY_LABELS_EN.close).toBe('Close');
    });
  });
});
