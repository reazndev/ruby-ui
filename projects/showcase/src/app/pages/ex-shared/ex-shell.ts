import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { rubyFolder, rubyHouse, rubyInbox, rubyLayers, rubySettings, rubyUsers } from '@reazndev/ruby-ui/icons';
import { RubySidebarImports } from '@reazndev/ruby-ui/navigation';

/** The pages of the demo app. Each example screen marks its own one active. */
const NAV = [
  { label: 'Overview', icon: rubyHouse, path: '/dashboard' },
  { label: 'Inbox', icon: rubyInbox, path: '/inbox', badge: 3 },
  { label: 'Team', icon: rubyUsers, path: null },
  { label: 'Settings', icon: rubySettings, path: '/settings' },
] as const;

const PROJECTS = [
  { label: 'Ruby UI', icon: rubyLayers },
  { label: 'Marketing site', icon: rubyFolder },
] as const;

/**
 * The frame every example screen shares: the library sidebar with the demo app's pages, and the
 * screen projected into its main panel. Below the shell breakpoint the sidebar is a drawer that
 * each screen opens with its own `rubySidebarTrigger`.
 */
@Component({
  selector: 'sc-ex-shell',
  imports: [RubySidebarImports, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-sidebar class="app" label="Ruby Labs" scroll="page">
      <span rubySidebarHeader class="brand"><i></i>Ruby Labs</span>
      <ruby-sidebar-section>
        @for (n of nav; track n.label) {
          @if (n.path) {
            <a
              rubySidebarItem
              [routerLink]="n.path"
              [label]="n.label"
              [icon]="n.icon"
              [badge]="badge(n)"
              [active]="n.label === active()"></a>
          } @else {
            <button rubySidebarItem [label]="n.label" [icon]="n.icon"></button>
          }
        }
      </ruby-sidebar-section>
      <ruby-sidebar-section label="Projects">
        @for (p of projects; track p.label) {
          <button rubySidebarItem [label]="p.label" [icon]="p.icon"></button>
        }
      </ruby-sidebar-section>
      <div rubySidebarMain class="main"><ng-content /></div>
    </ruby-sidebar>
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
  protected readonly nav = NAV;
  protected readonly projects = PROJECTS;

  protected badge(n: (typeof NAV)[number]): number | undefined {
    return 'badge' in n ? n.badge : undefined;
  }
}
