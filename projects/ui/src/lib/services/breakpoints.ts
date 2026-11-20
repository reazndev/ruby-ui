import { BreakpointObserver } from '@angular/cdk/layout';
import { Injectable, computed, inject } from '@angular/core';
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
export const RU_BREAKPOINTS = {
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
 *   readonly bp = inject(RuBreakpoints);
 *   @if (bp.isMobile()) { <ru-drawer …/> } @else { <ru-popover …/> }
 */
@Injectable({ providedIn: 'root' })
export class RuBreakpoints {
  private readonly state = toSignal(inject(BreakpointObserver).observe(Object.values(RU_BREAKPOINTS)), {
    requireSync: true,
  });
  private readonly matches = (query: string) => computed(() => !!this.state().breakpoints[query]);

  /** Narrower than 640px. */
  readonly isMobile = this.matches(RU_BREAKPOINTS.mobile);
  /** Narrower than 760px: app shells show one pane and a drawer for navigation. */
  readonly isNarrowShell = this.matches(RU_BREAKPOINTS.narrowShell);
  /** 640px up to 1024px. */
  readonly isTablet = this.matches(RU_BREAKPOINTS.tablet);
  /** `coarse` for touch screens, `fine` for a mouse or trackpad. */
  readonly pointer = computed<'fine' | 'coarse'>(() => (this.state().breakpoints[RU_BREAKPOINTS.coarse] ? 'coarse' : 'fine'));
  /** The main input can hover. */
  readonly hover = this.matches(RU_BREAKPOINTS.hover);
}
