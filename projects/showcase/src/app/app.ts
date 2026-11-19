import { ChangeDetectionStrategy, Component, DOCUMENT, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { RU_SPEEDS, RuMotion } from '@ruby/ui';
import { PAGES, PAGE_GROUPS } from './pages/registry';

type Theme = 'system' | 'light' | 'dark';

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
          <select [value]="theme()" (change)="theme.set($any($event.target).value)">
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label>
          Motion
          <select [value]="motion.speed()" (change)="motion.speed.set(+$any($event.target).value)">
            @for (s of speeds; track s.name; let i = $index) {
              <option [value]="i">{{ s.name }}</option>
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
  protected readonly theme = signal<Theme>(this.storedTheme());

  private readonly doc = inject(DOCUMENT);

  constructor() {
    effect(() => {
      const theme = this.theme();
      const root = this.doc.documentElement;
      if (theme === 'system') delete root.dataset['theme'];
      else root.dataset['theme'] = theme;
      try {
        localStorage.setItem('ru-theme', theme);
      } catch {}
    });
  }

  private storedTheme(): Theme {
    try {
      const v = localStorage.getItem('ru-theme');
      if (v === 'light' || v === 'dark') return v;
    } catch {}
    return 'system';
  }
}
