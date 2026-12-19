import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyCell, type RubyColumn, RubyTable } from '@reazndev/ruby-ui/data';
import { RubyCollapsibleImports } from '@reazndev/ruby-ui/display';
import { RubyEmptyState } from '@reazndev/ruby-ui/feedback';
import { rubyChevronDown, RubyIcon } from '@reazndev/ruby-ui/icons';
import { formatDate, loadChangelog } from '@showcase/pages/changelog/changelog-data';
import { type ChangeEntry, type Changelog } from '@showcase/pages/changelog/changelog-types';

/**
 * The foot of a docs page: a collapsed "Changelog" row with the date of the last change, opening to
 * a table of every change to the page. Each title links to its entry on the Changelog page.
 */
@Component({
  selector: 'sc-page-changes',
  imports: [
    RouterLink,
    RubyCollapsibleImports,
    RubyIcon,
    RubyTable,
    RubyCell,
    RubyEmptyState,
    RubyButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div rubyCollapsible>
      <button
        rubyCollapsibleTrigger
        class="trigger"
      >
        Changelog <span class="date">Updated {{ updated() }}</span>
        <ruby-icon
          class="ruby-chevron"
          [icon]="chevron"
        />
      </button>
      <ruby-collapsible-content>
        <ruby-table
          density="compact"
          [data]="rows()"
          [columns]="columns"
          [loading]="!data() && !failed()"
        >
          <ng-template
            rubyCell="title"
            let-row
          >
            <a
              class="title"
              routerLink="/changelog"
              [fragment]="row.id"
              >{{ row.title }}
              <span
                class="out"
                aria-hidden="true"
                >↗</span
              ></a
            >
          </ng-template>
          @if (failed()) {
            <ruby-empty-state
              variant="row"
              role="alert"
              text="Couldn’t load the changelog"
            >
              <button
                rubyButton
                size="sm"
                (click)="load()"
                >Try again</button
              >
            </ruby-empty-state>
          }
        </ruby-table>
      </ruby-collapsible-content>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .trigger {
      color: var(--fg-2);
      font-size: 14px;
    }
    .date {
      color: var(--fg-3);
    }
    /* Cell text lines up with the trigger and the page column; the row lines run 10px past it. */
    ruby-collapsible-content ruby-table {
      margin: 12px -10px 0;
    }
    /*
     * The whole row is the link: the row shows hover (the table's nearest-row zone), so the arrow,
     * the cursor and the click follow the row, not the title's own box.
     */
    :host ::ng-deep tr.ruby-table-row {
      position: relative;
      cursor: pointer;
    }
    .title {
      color: inherit;
      text-decoration: none;
      outline: none;
    }
    .title::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: var(--row-r);
    }
    .title:focus-visible::after {
      outline: var(--focus-width) solid var(--focus);
      outline-offset: calc(-1 * var(--focus-width));
    }
    .out {
      color: var(--fg-3);
      transition: color var(--t-hover) var(--ease-out);
    }
    :host ::ng-deep tr.ruby-table-row[data-hot] :is(.title, .out) {
      color: var(--fg);
    }
  `,
})
export class ScPageChanges {
  /** The page's route path, such as `collapsible`. */
  readonly path = input.required<string>();
  /** ISO date of the page's newest change. */
  readonly date = input.required<string>();

  protected readonly chevron = rubyChevronDown;
  protected readonly columns: Array<RubyColumn<ChangeEntry>> = [
    { key: 'date', label: 'Date', value: (e) => formatDate(e.date) },
    { key: 'type', label: 'Type' },
    { key: 'title', label: 'Change' },
  ];
  protected readonly data = signal<Changelog | null>(null);
  protected readonly failed = signal(false);
  protected readonly updated = computed(() => formatDate(this.date(), true));
  protected readonly rows = computed(() => {
    const data = this.data();
    if (!data) {
      return [];
    }
    const page = '/' + this.path();
    return data.entries.filter((e) => e.components.some((k) => data.components[k]?.path === page));
  });

  constructor() {
    // Fetched ahead, so the table opens at its full height instead of growing when the data lands.
    afterNextRender(() => this.load());
  }

  protected load(): void {
    this.failed.set(false);
    loadChangelog().then(
      (data) => this.data.set(data),
      () => this.failed.set(true),
    );
  }
}
