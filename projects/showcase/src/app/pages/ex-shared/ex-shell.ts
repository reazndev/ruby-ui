import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, Signal, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { RU_SIDEBAR, ruFolder, ruHouse, ruInbox, ruLayers, ruSettings, ruUsers } from '@ruby/ui';
import { map } from 'rxjs';

/** Where the example screens switch to their phone layout (same as the showcase shell). */
export const EX_NARROW = '(max-width: 760px)';

export function injectNarrow(): Signal<boolean> {
  const bp = inject(BreakpointObserver);
  return toSignal(bp.observe(EX_NARROW).pipe(map((s) => s.matches)), { initialValue: bp.isMatched(EX_NARROW) });
}

/** The pages of the demo app. Each example screen marks its own one active. */
const NAV = [
  { label: 'Overview', icon: ruHouse, path: '/ex-dashboard' },
  { label: 'Inbox', icon: ruInbox, path: '/ex-inbox', badge: 3 },
  { label: 'Team', icon: ruUsers, path: null },
  { label: 'Settings', icon: ruSettings, path: '/ex-settings' },
] as const;

const PROJECTS = [
  { label: 'Ruby UI', icon: ruLayers },
  { label: 'Marketing site', icon: ruFolder },
] as const;

/**
 * The frame every example screen shares: the library sidebar with the demo app's pages, and the
 * screen projected into its main panel. Phones get the icon rail.
 */
@Component({
  selector: 'sc-ex-shell',
  imports: [RU_SIDEBAR, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-sidebar class="app" label="Acme" [collapsed]="narrow()">
      <span ruSidebarHeader class="brand"><i></i>Acme</span>
      <ru-sidebar-section>
        @for (n of nav; track n.label) {
          @if (n.path) {
            <a ruSidebarItem [routerLink]="n.path" [label]="n.label" [icon]="n.icon" [badge]="badge(n)" [active]="n.label === active()"></a>
          } @else {
            <button ruSidebarItem [label]="n.label" [icon]="n.icon"></button>
          }
        }
      </ru-sidebar-section>
      <ru-sidebar-section label="Projects">
        @for (p of projects; track p.label) {
          <button ruSidebarItem [label]="p.label" [icon]="p.icon"></button>
        }
      </ru-sidebar-section>
      <div ruSidebarMain class="main"><ng-content /></div>
    </ru-sidebar>
  `,
  styles: `
    :host { display: block; }
    .app { min-height: calc(100dvh - 120px); }
    .brand { display: inline-flex; align-items: center; gap: 8px; font-weight: 650; font-size: 14px; }
    .brand i { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(var(--pri-top), var(--pri-bot)); }
    .main { display: flex; flex-direction: column; min-width: 0; height: 100%; }
  `,
})
export class ScExShell {
  /** Label of the active page. */
  readonly active = input.required<string>();
  protected readonly narrow = injectNarrow();
  protected readonly nav = NAV;
  protected readonly projects = PROJECTS;

  protected badge(n: (typeof NAV)[number]): number | undefined {
    return 'badge' in n ? n.badge : undefined;
  }
}
