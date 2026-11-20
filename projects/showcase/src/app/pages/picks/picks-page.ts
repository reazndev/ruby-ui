import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  RuButton,
  RuCopyButton,
  RuIcon,
  RuList,
  RuListItem,
  RuProgress,
  ruCircleCheck,
  ruRefreshCw,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScPicks } from '../../kit/picks';
import { PAGES, PAGE_GROUPS } from '../registry';

interface PickRow {
  key: string;
  path: string;
  /** Page title, plus the group label when the page has more than one group. */
  title: string;
  /** "B Pillow cap", or empty when nothing is picked. */
  picked: string;
}

/**
 * Every version group the showcase knows about and what is picked in it. Groups register as their
 * page renders; "Scan" renders every page once off screen to find the rest.
 */
@Component({
  selector: 'sc-picks-page',
  imports: [SC_KIT, RuList, RuListItem, RouterLink, RuButton, RuCopyButton, RuIcon, RuProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Picks" [lede]="lede()">
      <div class="actions">
        <button ruCopyButton variant="secondary" [value]="markdown()" [disabled]="!pickedCount()" #copy="ruCopyButton">
          {{ copy.copied() ? 'Copied' : 'Copy as markdown' }}
        </button>
        <button ruButton variant="ghost" [icon]="scanIcon" [loading]="picks.scanning()" (click)="picks.scan()">
          Scan all pages
        </button>
        <ru-progress class="progress" [value]="pickedCount()" [max]="rows().length || 1" aria-label="Picked" />
      </div>

      @for (section of sections(); track section.name) {
        <section class="group">
          <h2>{{ section.name }}</h2>
          <ru-list>
            @for (row of section.rows; track row.key) {
              <a ruListItem [routerLink]="'/' + row.path">
                {{ row.title }}
                <span ruMeta [class.open]="!row.picked">{{ row.picked || 'Not picked' }}</span>
                @if (row.picked) {
                  <ru-icon ruTrail class="done" [icon]="doneIcon" />
                }
              </a>
            }
          </ru-list>
        </section>
      } @empty {
        <p class="empty">{{ picks.scanning() ? 'Scanning pages…' : 'No versions found yet. Scan all pages.' }}</p>
      }
    </sc-page>
  `,
  styles: `
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; max-width: 720px; }
    .progress { flex: 1 1 160px; max-width: 240px; margin-left: auto; }
    .group { display: flex; flex-direction: column; gap: 8px; max-width: 720px; }
    h2 { margin: 0; font-size: 13px; font-weight: 600; color: var(--fg-3); }
    [ruMeta].open { color: var(--fg-3); }
    [ruMeta]:not(.open) { color: var(--fg); }
    .done { color: var(--accent-fg); }
    .empty { margin: 0; color: var(--fg-3); font-size: 14px; }
    @media (max-width: 560px) { .progress { flex-basis: 100%; max-width: none; margin-left: 0; } }
  `,
})
export class PicksPage {
  protected readonly picks = inject(ScPicks);
  protected readonly scanIcon = ruRefreshCw;
  protected readonly doneIcon = ruCircleCheck;

  /** Rows in sidebar order, one per version group. */
  protected readonly rows = computed<(PickRow & { group: string })[]>(() => {
    const catalogue = this.picks.catalogue();
    const picks = this.picks.picks();
    return PAGES.flatMap((page) => {
      const groups = (catalogue[page.path] ?? []).filter((g) => g.versions.length);
      return groups.map((g) => {
        const name = picks[g.key];
        const version = g.versions.find((v) => v.name === name);
        return {
          key: g.key,
          path: page.path,
          group: page.group,
          title: groups.length > 1 && g.label ? `${page.title} (${g.label})` : page.title,
          picked: name ? `${name} ${version?.label ?? ''}`.trim() : '',
        };
      });
    });
  });

  protected readonly sections = computed(() =>
    PAGE_GROUPS.map((name) => ({ name, rows: this.rows().filter((r) => r.group === name) })).filter((s) => s.rows.length),
  );

  protected readonly pickedCount = computed(() => this.rows().filter((r) => r.picked).length);

  protected readonly lede = computed(() => {
    const total = this.rows().length;
    return total ? `${this.pickedCount()} of ${total} picked.` : 'Pick one version per component.';
  });

  protected readonly markdown = computed(() =>
    this.rows()
      .filter((r) => r.picked)
      .map((r) => `- ${r.title}: ${r.picked}`)
      .join('\n'),
  );

  constructor() {
    void this.picks.scan('missing');
  }
}
