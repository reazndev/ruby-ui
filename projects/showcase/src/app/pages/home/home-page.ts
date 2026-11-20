import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { RuButton, RuCard, RuDotText, ruArrowRight } from '@ruby/ui';
import { map } from 'rxjs';
import { PAGES, PAGE_GROUPS } from '../registry';

/** Landing page: the brand in the dot font, the way into the review, and one card per sidebar group. */
@Component({
  selector: 'sc-home-page',
  imports: [RouterLink, RuButton, RuCard, RuDotText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="hero">
      <ru-dot-text text="RUBY-UI" [dot]="narrow() ? 4 : 7" />
      <p>Angular components with concave corners, lowkey depth and one global speed.</p>
      <a ruButton variant="primary" routerLink="/review" [iconEnd]="arrow">Review changes</a>
    </header>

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
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(160px, 100%), 1fr)); gap: 12px; }
    .grid a { color: inherit; text-decoration: none; --card-pad: 16px 18px; }
    .name { display: block; font-size: 14px; font-weight: 600; color: var(--fg); }
    .count { display: block; margin-top: 2px; font-size: 12px; color: var(--fg-3); }
  `,
})
export class HomePage {
  protected readonly arrow = ruArrowRight;
  protected readonly narrow = toSignal(inject(BreakpointObserver).observe('(max-width: 560px)').pipe(map((s) => s.matches)), {
    initialValue: false,
  });

  protected readonly groups = PAGE_GROUPS.filter((name) => name !== 'Start')
    .map((name) => {
      const pages = PAGES.filter((p) => p.group === name);
      return { name, count: pages.length, first: pages[0]?.path };
    })
    .filter((g) => g.count);
}
