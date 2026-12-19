import { DOCUMENT, ViewportScroller } from '@angular/common';
import { inject, Injectable, type Provider, signal } from '@angular/core';

import { makeRubyFeature, type RubyFeature } from '../foundations/config/tokens';

/**
 * The element that scrolls the page content: the sidebar's main panel while it scrolls on its own,
 * null while the window scrolls. Set by the sidebar; read by the table of contents and by
 * `provideRubyPanelScrolling`.
 */
@Injectable({ providedIn: 'root' })
export class RubyScrollRoot {
  readonly panel = signal<HTMLElement | null>(null);
}

/**
 * The router's scroller, pointed at the panel while it scrolls and at the window otherwise, so
 * scroll restoration, scroll to top on navigation and `#fragment` jumps keep working.
 */
class RubyPanelViewportScroller implements ViewportScroller {
  private readonly doc = inject(DOCUMENT);
  private readonly root = inject(RubyScrollRoot);
  private offset: () => [number, number] = () => [0, 0];

  setOffset(offset: [number, number] | (() => [number, number])): void {
    this.offset = typeof offset === 'function' ? offset : () => offset;
  }

  getScrollPosition(): [number, number] {
    const el = this.target();
    return [el.scrollLeft, el.scrollTop];
  }

  scrollToPosition([left, top]: [number, number], options?: ScrollOptions): void {
    this.target().scrollTo({ ...options, left, top });
  }

  scrollToAnchor(anchor: string, options?: ScrollOptions): void {
    const el =
      this.doc.getElementById(anchor) ?? Array.from(this.doc.getElementsByName(anchor)).at(0);
    if (!el) {
      return;
    }
    const target = this.target();
    // The window's scroller starts at the top of the screen; a panel starts at its own edge.
    const box = target === this.root.panel() ? target.getBoundingClientRect() : { left: 0, top: 0 };
    const rect = el.getBoundingClientRect();
    const [x, y] = this.offset();
    target.scrollTo({
      ...options,
      left: rect.left - box.left + target.scrollLeft - x,
      top: rect.top - box.top + target.scrollTop - y,
    });
  }

  setHistoryScrollRestoration(scrollRestoration: 'auto' | 'manual'): void {
    const history = this.doc.defaultView?.history;
    if (history) {
      history.scrollRestoration = scrollRestoration;
    }
  }

  private target(): Element {
    return this.root.panel() ?? this.doc.scrollingElement ?? this.doc.documentElement;
  }
}

/**
 * Lets the router scroll the sidebar's main panel. Add it next to `provideRouter` in an app whose
 * `ruby-sidebar` scrolls its panel (the default); without it the router scrolls the window, which
 * then does not move.
 *
 *   providers: [provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })), provideRubyPanelScrolling()]
 */
export function provideRubyPanelScrolling(): Provider {
  return { provide: ViewportScroller, useClass: RubyPanelViewportScroller };
}

/**
 * Panel scrolling for `provideRuby`: the same as `provideRubyPanelScrolling()`.
 *
 *   provideRuby({}, withRubyPanelScrolling())
 */
export function withRubyPanelScrolling(): RubyFeature<'panel-scrolling'> {
  return makeRubyFeature('panel-scrolling', [provideRubyPanelScrolling()]);
}
