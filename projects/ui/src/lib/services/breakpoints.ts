import { BreakpointObserver } from '@angular/cdk/layout';
import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

/**
 * The one width scale (docs/design.md, "Breakpoints"). SCSS can't import these, so media queries in
 * component styles repeat the same numbers.
 *
 * - `mobile` (< 640px): components switch to their phone form (sheets, full-width dialogs).
 * - `narrowShell` (< 760px): app shells switch to their phone layout (sidebar drawer, one pane).
 * - `tablet` (640–1023px).
 * - Rows inside a component (settings row, stepper) use container queries at 440px instead.
 */
export const RUBY_BREAKPOINTS = {
  mobile: '(max-width: 639.98px)',
  narrowShell: '(max-width: 759.98px)',
  tablet: '(min-width: 640px) and (max-width: 1023.98px)',
  coarse: '(pointer: coarse)',
  hover: '(hover: hover)',
} as const;

/**
 * Viewport and input signals on the CDK BreakpointObserver. Components read them to pick a drawer
 * over a popover, or a sheet over a dialog, on phones.
 *
 *   readonly bp = inject(RubyBreakpoints);
 *   @if (bp.isMobile()) { <ruby-drawer …/> } @else { <ruby-popover …/> }
 */
@Injectable({ providedIn: 'root' })
export class RubyBreakpoints {
  private readonly state = toSignal(
    inject(BreakpointObserver).observe(Object.values(RUBY_BREAKPOINTS)),
    {
      requireSync: true,
    },
  );

  /** Narrower than 640px. */
  readonly isMobile = this.matches(RUBY_BREAKPOINTS.mobile);
  /** Narrower than 760px: app shells show one pane and a drawer for navigation. */
  readonly isNarrowShell = this.matches(RUBY_BREAKPOINTS.narrowShell);
  /** 640px up to 1024px. */
  readonly isTablet = this.matches(RUBY_BREAKPOINTS.tablet);
  /** `coarse` for touch screens, `fine` for a mouse or trackpad. */
  readonly pointer = computed<'fine' | 'coarse'>(() =>
    this.state().breakpoints[RUBY_BREAKPOINTS.coarse] ? 'coarse' : 'fine',
  );
  /** The main input can hover. */
  readonly hover = this.matches(RUBY_BREAKPOINTS.hover);

  private matches(query: string) {
    return computed(() => this.state().breakpoints[query] === true);
  }
}
