import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { RuBadge, RuButton, RuCard, RuDotText, ruArrowRight } from '@ruby/ui';
import { map } from 'rxjs';
import { ScPicks } from '../../kit/picks';
import { PAGES, PAGE_GROUPS } from '../registry';

/** Landing page: the brand in the dot font, the way into picking, and one card per sidebar group. */
@Component({
  selector: 'sc-home-page',
  imports: [RouterLink, RuBadge, RuButton, RuCard, RuDotText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="hero">
      <ru-dot-text text="RUBY-UI" [dot]="narrow() ? 4 : 7" />
      <p>Angular components with concave corners, lowkey depth and one global speed.</p>
      <a ruButton variant="primary" routerLink="/picks" [iconEnd]="arrow">Pick versions</a>
    </header>

    <section class="night" aria-labelledby="night-title">
      <h2 id="night-title">Night run</h2>
      <ul>
        @for (g of groups; track g.name) {
          <li>
            {{ g.name }}
            @if (progress()[g.name]; as p) {
              <ru-badge [tone]="p.picked === p.total ? 'success' : 'neutral'">{{ p.picked }}/{{ p.total }}</ru-badge>
            }
          </li>
        }
      </ul>
    </section>

    <section class="grid" aria-label="Groups">
      @for (g of groups; track g.name) {
        <a ruCard interactive [routerLink]="'/' + g.first">
          <span class="name">{{ g.name }}</span>
          <span class="count">{{ g.count }} {{ g.count === 1 ? 'page' : 'pages' }}</span>
        </a>
      }
    </section>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 40px; max-width: 1180px; padding-top: 16px; }
    .hero { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
    .hero p { margin: 0; color: var(--fg-2); font-size: 15px; }
    h2 { margin: 0 0 10px; font-size: 13px; font-weight: 600; color: var(--fg-3); }
    .night ul { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 0; padding: 0; list-style: none; font-size: 13px; color: var(--fg-2); }
    .night li { display: inline-flex; align-items: center; gap: 6px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(160px, 100%), 1fr)); gap: 12px; }
    .grid a { color: inherit; text-decoration: none; --card-pad: 16px 18px; }
    .name { display: block; font-size: 14px; font-weight: 600; color: var(--fg); }
    .count { display: block; margin-top: 2px; font-size: 12px; color: var(--fg-3); }
  `,
})
export class HomePage {
  private readonly picks = inject(ScPicks);
  protected readonly arrow = ruArrowRight;
  protected readonly narrow = toSignal(inject(BreakpointObserver).observe('(max-width: 560px)').pipe(map((s) => s.matches)), {
    initialValue: false,
  });

  protected readonly groups = PAGE_GROUPS.filter((name) => name !== 'Start')
    .map((name) => {
      const pages = PAGES.filter((p) => p.group === name);
      return { name, count: pages.length, first: pages[0]?.path, paths: pages.map((p) => p.path) };
    })
    .filter((g) => g.count);

  /** Per group: version groups seen so far and how many are picked. Empty until pages register. */
  protected readonly progress = computed(() => {
    const catalogue = this.picks.catalogue();
    const picks = this.picks.picks();
    return Object.fromEntries(
      this.groups.map((g) => {
        const keys = g.paths.flatMap((path) => (catalogue[path] ?? []).filter((v) => v.versions.length).map((v) => v.key));
        return [g.name, keys.length ? { total: keys.length, picked: keys.filter((k) => picks[k]).length } : null];
      }),
    );
  });
}
