import { BreakpointObserver } from '@angular/cdk/layout';
import { inject, type Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

/** True below `max` px wide: overlay pages swap popovers and dialogs for drawers and sheets there. */
export function narrowViewport(max = 640): Signal<boolean> {
  return toSignal(
    inject(BreakpointObserver)
      .observe(`(max-width: ${max}px)`)
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );
}

/** Styles shared by the overlay demo pages. */
export const OVL_STYLES = `
  .row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; }
  .title { margin: 0 0 4px; font: 650 14px/1.3 var(--font); }
  .muted { margin: 0; color: var(--fg-2); font-size: 13px; }
  .stack { display: grid; gap: 10px; min-width: min(264px, 100%); }
`;
