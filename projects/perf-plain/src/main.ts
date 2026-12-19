import { ChangeDetectionStrategy, Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'perf-app',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <nav aria-label="Delivery monitor">
      <a
        routerLink="/installation"
        routerLinkActive="active"
        ariaCurrentWhenActive="page"
        >Integration</a
      >
      <a
        routerLink="/table"
        routerLinkActive="active"
        ariaCurrentWhenActive="page"
        >Endpoints</a
      >
      <a
        routerLink="/chart"
        routerLinkActive="active"
        ariaCurrentWhenActive="page"
        >Traffic</a
      >
    </nav>
    <main><router-outlet /></main>
  `,
})
class App {}

bootstrapApplication(App, {
  providers: [
    provideRouter([
      {
        path: 'installation',
        loadComponent: () => import('./integration').then((m) => m.Integration),
      },
      { path: 'table', loadComponent: () => import('./endpoints').then((m) => m.Endpoints) },
      { path: 'chart', loadComponent: () => import('./traffic').then((m) => m.Traffic) },
      { path: '', pathMatch: 'full', redirectTo: 'installation' },
    ]),
  ],
}).catch((error: unknown) => reportError(error));
