import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RubyButton, RubyLink } from '@reazndev/ruby-ui/actions';
import { RubyAutoSkeleton, RubyEmptyState, skeletonSamples } from '@reazndev/ruby-ui/feedback';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { map } from 'rxjs';

import { formatDate, loadChangelog } from './changelog-data';
import { type ChangeEntry, type Changelog } from './changelog-types';

const ALL = 'all';

const SAMPLE: ChangeEntry = {
  id: '',
  date: '2026-12-10',
  version: '',
  type: 'Changed',
  title: 'A change to a component',
  body: [{ text: 'One or two lines that say what changed and what it means for you.' }],
  components: [],
};

/** The changelog, built from the git history: dates on the left, entries on the right. */
@Component({
  selector: 'sc-changelog-page',
  imports: [SC_KIT, RouterLink, RubySelect, RubyLink, RubyAutoSkeleton, RubyEmptyState, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './changelog-page.scss',
  template: `
    <sc-page
      title="Changelog"
      lede="What changed in ruby-ui, newest first."
    >
      <ruby-select
        class="filter"
        search
        [options]="options()"
        [value]="component()"
        (valueChange)="pick($event)"
        [loading]="!data()"
        aria-label="Component"
        searchPlaceholder="Find a component"
      />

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
      } @else {
        <div
          class="days"
          [rubySkeleton]="!data()"
        >
          @for (day of days(); track day.date + day.label) {
            <section
              class="day"
              [attr.aria-label]="day.label"
            >
              <time
                class="date"
                [attr.datetime]="day.date"
                >{{ day.label }}</time
              >
              <div class="entries">
                @for (e of day.entries; track $index) {
                  <article
                    class="entry"
                    [id]="e.id || null"
                  >
                    <p class="type">{{ e.breaking ? 'Breaking change' : e.type }}</p>
                    <h2>{{ e.title }}</h2>
                    @for (block of e.body; track $index) {
                      @if ('items' in block) {
                        <ul>
                          @for (item of block.items; track $index) {
                            <li>{{ item }}</li>
                          }
                        </ul>
                      } @else {
                        <p>{{ block.text }}</p>
                      }
                    }
                    @if (e.components.length) {
                      <p class="components">
                        @for (key of e.components; track key; let last = $last) {
                          @let c = data()!.components[key];
                          @if (c.path) {
                            <a
                              rubyLink
                              [routerLink]="c.path"
                              >{{ c.name }}</a
                            >
                          } @else {
                            <span>{{ c.name }}</span>
                          }
                          @if (!last) {
                            <span aria-hidden="true">·</span>
                          }
                        }
                      </p>
                    }
                  </article>
                }
              </div>
            </section>
          }
        </div>
      }
    </sc-page>
  `,
})
export class ChangelogPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);

  protected readonly data = signal<Changelog | null>(null);
  protected readonly failed = signal(false);
  protected readonly component = toSignal(
    this.route.queryParamMap.pipe(map((q) => q.get('component') ?? ALL)),
    {
      initialValue: ALL,
    },
  );

  protected readonly options = computed<Array<RubyPickOption<string>>>(() => [
    { value: ALL, label: 'All components' },
    ...Object.entries(this.data()?.components ?? {}).map(([value, c]) => ({
      value,
      label: c.name,
    })),
  ]);

  /** Entries grouped by date, filtered to the picked component; sample days while loading. */
  protected readonly days = computed(() => {
    const data = this.data();
    if (!data) {
      return skeletonSamples(2, (i) => ({
        date: `${i}`,
        label: 'Dec 10, 2026',
        entries: skeletonSamples(2 - i, SAMPLE),
      }));
    }
    const picked = this.component();
    const shown =
      picked === ALL ? data.entries : data.entries.filter((e) => e.components.includes(picked));
    return shown
      .reduce<ChangeEntry[][]>((days, entry) => {
        const day = days.at(-1);
        if (day && day[0].date === entry.date && day[0].version === entry.version) {
          day.push(entry);
        } else {
          days.push([entry]);
        }
        return days;
      }, [])
      .map((entries) => ({
        date: entries[0].date,
        label: `v${entries[0].version} · ${formatDate(entries[0].date)}`,
        entries,
      }));
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.failed.set(false);
    loadChangelog().then(
      (data) => {
        this.data.set(data);
        this.revealFragment();
      },
      () => this.failed.set(true),
    );
  }

  protected pick(value: unknown): void {
    const component = value === ALL ? null : value;
    this.router.navigate([], { queryParams: { component }, replaceUrl: true }).catch(reportError);
  }

  /** The router scrolls to #id on navigation, before the entries exist, so scroll again once they render. */
  private revealFragment(): void {
    const id = this.route.snapshot.fragment;
    if (id == null || id === '') {
      return;
    }
    afterNextRender(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), {
      injector: this.injector,
    });
  }
}
