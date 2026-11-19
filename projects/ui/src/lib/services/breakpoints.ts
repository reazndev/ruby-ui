import { BreakpointObserver } from '@angular/cdk/layout';
import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

/** Width ranges shared with the library's own media queries (sheets switch at 640px). */
export const RU_BREAKPOINTS = {
  mobile: '(max-width: 639.98px)',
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
  /** 640px up to 1024px. */
  readonly isTablet = this.matches(RU_BREAKPOINTS.tablet);
  /** `coarse` for touch screens, `fine` for a mouse or trackpad. */
  readonly pointer = computed<'fine' | 'coarse'>(() => (this.state().breakpoints[RU_BREAKPOINTS.coarse] ? 'coarse' : 'fine'));
  /** The main input can hover. */
  readonly hover = this.matches(RU_BREAKPOINTS.hover);
}
