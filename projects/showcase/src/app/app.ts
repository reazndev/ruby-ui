import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { RU_SPEEDS, RuMotion, RuTheme } from '@ruby/ui';
import { PAGES, PAGE_GROUPS } from './pages/registry';

/** Showcase shell: sidebar of pages, and theme and motion speed controls. */
@Component({
  selector: 'ru-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.scss',
  template: `
    <aside class="side">
      <a class="brand" routerLink="/">ruby-ui</a>
      @for (group of groups; track group.name) {
        <nav class="group" [attr.aria-label]="group.name">
          <h2>{{ group.name }}</h2>
          @for (page of group.pages; track page.path) {
            <a [routerLink]="page.path" routerLinkActive="active">{{ page.title }}</a>
          }
        </nav>
      }
      <a class="sketch" href="sketch/index.html">Sketch</a>
    </aside>
    <div class="main">
      <header class="bar">
        <label>
          Theme
          <select [value]="theme.mode()" (change)="theme.mode.set($any($event.target).value)">
            <option value="system" [selected]="theme.mode() === 'system'">System</option>
            <option value="light" [selected]="theme.mode() === 'light'">Light</option>
            <option value="dark" [selected]="theme.mode() === 'dark'">Dark</option>
          </select>
        </label>
        <label>
          Motion
          <select [value]="motion.speed()" (change)="motion.speed.set(+$any($event.target).value)">
            @for (s of speeds; track s.name; let i = $index) {
              <option [value]="i" [selected]="motion.speed() === i">{{ s.name }}</option>
            }
          </select>
        </label>
      </header>
      <main class="content"><router-outlet /></main>
    </div>
  `,
})
export class App {
  protected readonly motion = inject(RuMotion);
  protected readonly speeds = RU_SPEEDS;
  protected readonly groups = PAGE_GROUPS.map((name) => ({ name, pages: PAGES.filter((p) => p.group === name) })).filter(
    (g) => g.pages.length,
  );
  protected readonly theme = inject(RuTheme);
}
