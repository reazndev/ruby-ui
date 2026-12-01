import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuButton, RuEmptyState, RuProgress, RuSegmented, RuSelect, RuSwitch, RuToggle, ruListChecks } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { REVIEW_ITEMS, ReviewItem, ReviewStatus } from './items';
import { STATUS_LABEL, ScReviewItem } from './review-item';

const STORE_KEY = 'sc-review-checked';
const ALL = 'all';
const SECTIONS = [...new Set(REVIEW_ITEMS.map((item) => item.section))];
const STATUSES = Object.keys(STATUS_LABEL) as ReviewStatus[];

function loadChecked(): ReadonlySet<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

function saveChecked(ids: ReadonlySet<string>): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify([...ids]));
  } catch {
    // Private mode or full storage: ticks still hold for this visit.
  }
}

/** Every request from the version picks, what to check, and a live preview of its page. */
@Component({
  selector: 'sc-review-page',
  imports: [SC_KIT, ScReviewItem, RuButton, RuEmptyState, RuProgress, RuSegmented, RuSelect, RuSwitch, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Review" [lede]="lede()">
      <div class="bar">
        <ru-progress class="progress" [value]="checkedCount()" [max]="total" aria-label="Checked" />
        <div class="filters">
          <ru-select [options]="sectionOptions" [(value)]="section" aria-label="Section" />
          <ru-segmented [(value)]="status" aria-label="Status">
            <button ruToggle="all">All</button>
            @for (s of statuses; track s) {
              <button [ruToggle]="s">{{ statusLabel[s] }}</button>
            }
          </ru-segmented>
          <ru-switch [(checked)]="hideChecked">Hide checked</ru-switch>
        </div>
      </div>

      @for (group of groups(); track group.name) {
        <section class="group" [attr.aria-label]="group.name">
          <h2>{{ group.name }}</h2>
          @for (item of group.items; track item.id) {
            <sc-review-item [item]="item" [checked]="checked().has(item.id)" (checkedChange)="setChecked(item.id, $event)" />
          }
        </section>
      } @empty {
        <ru-empty-state [icon]="emptyIcon" text="Nothing matches these filters">
          <button ruButton (click)="clearFilters()">Clear filters</button>
        </ru-empty-state>
      }
    </sc-page>
  `,
  styles: `
    .bar { display: flex; flex-direction: column; gap: 12px; margin-top: -24px; }
    .progress { max-width: 320px; }
    .filters { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
    .filters ru-switch { margin-left: auto; }
    .group { display: flex; flex-direction: column; gap: 8px; }
    h2 { margin: 0 0 4px; font-size: 13px; font-weight: 600; color: var(--fg-3); }
    @media (max-width: 560px) {
      .progress { max-width: none; }
      .filters ru-switch { margin-left: 0; }
    }
  `,
})
export class ReviewPage {
  protected readonly total = REVIEW_ITEMS.length;
  protected readonly statuses = STATUSES;
  protected readonly statusLabel = STATUS_LABEL;
  protected readonly emptyIcon = ruListChecks;
  protected readonly sectionOptions = [
    { value: ALL, label: 'All sections' },
    ...SECTIONS.map((name) => ({ value: name, label: name, hint: `${REVIEW_ITEMS.filter((i) => i.section === name).length}` })),
  ];

  protected readonly checked = signal(loadChecked());
  protected readonly section = signal<string | undefined>(ALL);
  protected readonly status = signal<string | null>(ALL);
  protected readonly hideChecked = signal(false);

  protected readonly checkedCount = computed(() => REVIEW_ITEMS.filter((i) => this.checked().has(i.id)).length);
  private readonly doneCount = REVIEW_ITEMS.filter((i) => i.status === 'done').length;
  protected readonly lede = computed(() => `${this.checkedCount()} of ${this.total} checked · ${this.doneCount} done by agents`);

  private readonly shown = computed(() => {
    const section = this.section() ?? ALL;
    const status = this.status() ?? ALL;
    return REVIEW_ITEMS.filter(
      (i: ReviewItem) =>
        (section === ALL || i.section === section) &&
        (status === ALL || i.status === status) &&
        !(this.hideChecked() && this.checked().has(i.id)),
    );
  });

  protected readonly groups = computed(() =>
    SECTIONS.map((name) => ({ name, items: this.shown().filter((i) => i.section === name) })).filter((g) => g.items.length),
  );

  protected setChecked(id: string, on: boolean): void {
    this.checked.update((ids) => new Set([...ids].filter((x) => x !== id).concat(on ? [id] : [])));
    saveChecked(this.checked());
  }

  protected clearFilters(): void {
    this.section.set(ALL);
    this.status.set(ALL);
    this.hideChecked.set(false);
  }
}
