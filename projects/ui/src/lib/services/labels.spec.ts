import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { injectRubyLabels, provideRubyLabels, RUBY_LABELS_EN } from './labels';
import { fixtureHost } from '../../fixture-host';
import { RubyChip } from '../display/chip';
import { RubyTagInput } from '../extras/tag-input';
import { provideRuby } from '../foundations/config/config';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyPagination } from '../navigation/pagination/pagination';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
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
  imports: [RubyPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRubyLabels({ nextPage: 'Nächste Seite' })],
  template: `<ruby-pagination [pageCount]="3" />`,
})
class ChildHost {}

function render<T>(type: new () => T): HTMLElement {
  // jsdom has no Web Animations; at Instant nothing animates.
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  return fixtureHost(fixture);
}

const label = (host: HTMLElement, selector: string) =>
  host.querySelector(selector)?.getAttribute('aria-label');

describe('Labels', () => {
  it('are English by default', () => {
    const host = render(Host);
    expect(TestBed.runInInjectionContext(injectRubyLabels)).toBe(RUBY_LABELS_EN);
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
});
