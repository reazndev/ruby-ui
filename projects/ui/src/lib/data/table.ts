import { CdkTableModule } from '@angular/cdk/table';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
} from '@angular/core';
import { RuCheckbox } from '../choice/checkbox';
import { RuAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RuEmptyState } from '../feedback/empty-state';
import { RuFuse } from '../foundations/fuse';
import { hoverZone } from '../foundations/interactions/hover-zone';
import { motionBlur } from '../foundations/motion/effects';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuIcon, ruArrowDown, ruArrowUp, ruChevronsUpDown, ruInbox } from '../icons';
import { sampleRows, sampleText } from './placeholder';
import { RuScrollFade } from '../layout/scroll-fade';

export interface RuColumn<T> {
  readonly key: string;
  readonly label: string;
  /** Right-aligned with tabular numbers. */
  readonly numeric?: boolean;
  readonly sortable?: boolean;
  /** The value shown and sorted on. Defaults to `row[key]`. */
  readonly value?: (row: T) => string | number | Date | null | undefined;
}

export interface RuSort {
  readonly key: string;
  readonly dir: 'asc' | 'desc';
}

/**
 * - `lines`: rows on the ground (0), separated by row lines; the header is plain text.
 * - `panel`: the table sits in a raised (+1) panel with its header in a recessed (−2) well.
 * - `pills`: no lines; hover and selection are rounded fills, so dense data stays calm. Neighbouring
 *   selected rows fuse into one fill (`ru-fuse`).
 */
export type RuTableLook = 'lines' | 'panel' | 'pills';

/** Below 520px wide: `scroll` sideways with fading edges, or `stack` each row as a block of label/value pairs. */
export type RuTableNarrow = 'scroll' | 'stack';

/**
 * A custom cell for one column; the row is the implicit context.
 *
 *   <ng-template ruCell="status" let-row><ru-status-dot … /></ng-template>
 */
@Directive({ selector: 'ng-template[ruCell]' })
export class RuCell<T = unknown> {
  readonly key = input.required<string>({ alias: 'ruCell' });
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);
}

type Value = string | number | Date | null | undefined;

const compare = (a: Value, b: Value): number => {
  if (a == null || b == null) return a == null ? (b == null ? 0 : 1) : -1;
  if (typeof a === 'string' || typeof b === 'string') return String(a).localeCompare(String(b), undefined, { numeric: true });
  return +a - +b;
};

const SAMPLES = sampleRows();

const NEXT_SORT: Record<'none' | RuSort['dir'], RuSort['dir'] | null> = { none: 'asc', asc: 'desc', desc: null };

/**
 * A data table on the CDK table: sticky header, sortable columns, row selection and tabular numbers.
 *
 *   <ru-table [data]="rows" [columns]="cols" selectable [(selection)]="picked" [(sort)]="sort">
 *     <ng-template ruCell="cost" let-row>{{ row.cost | currency }}</ng-template>
 *   </ru-table>
 *
 * Set `--table-max-h` to scroll inside the table under a sticky header. Rows sort in the table;
 * bind `sort` to read or set the order. The header checkbox selects all rows, or clears them.
 *
 * `loading` draws the rows as skeleton bones (the auto skeleton; `ruSkeletonDelay` and
 * `ruSkeletonMinDuration` tune it). With no rows yet, the table lays out sample rows under the
 * bones; pass sample data instead for bones closer to the real cells. With no rows and not
 * loading, the table shows an empty state; project your own `ru-empty-state` to change it.
 */
@Component({
  selector: 'ru-table',
  imports: [CdkTableModule, NgTemplateOutlet, RuCheckbox, RuFuse, RuIcon, RuShape, RuLayer, RuScrollFade, RuEmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: RuAutoSkeleton, inputs: ['ruSkeleton: loading', 'ruSkeletonDelay', 'ruSkeletonMinDuration', 'ruSkeletonFrom'] }],
  host: {
    class: 'ru-table',
    '[attr.data-look]': 'look()',
    '[attr.data-density]': 'density()',
    '[attr.data-narrow]': 'narrow()',
  },
  template: `
    @if (look() === 'panel') {
      <div class="ru-table-panel" ruShape ruLayer="1"><ng-container *ngTemplateOutlet="table" /></div>
    } @else {
      <ng-container *ngTemplateOutlet="table" />
    }

    <ng-template #table>
      <div class="ru-table-scroll" ruScrollFade>
        <div class="ru-table-inner">
          @if (look() === 'panel') {
            <div class="ru-table-well" ruShape ruLayer="-2" aria-hidden="true"></div>
          } @else if (look() === 'pills') {
            <ru-fuse items="tr.ru-table-row" on="[data-selected]" paint="tint" />
          }
          <table cdk-table [dataSource]="rows()" [trackBy]="trackBy()">
            <ng-container cdkColumnDef="ru-select">
              <th cdk-header-cell *cdkHeaderCellDef class="ru-table-select">
                <ru-checkbox
                  aria-label="Select all rows"
                  [checked]="allSelected()"
                  [indeterminate]="someSelected()"
                  (checkedChange)="selectAll($event)"
                />
              </th>
              <td cdk-cell *cdkCellDef="let row" class="ru-table-select">
                <ru-checkbox aria-label="Select row" [checked]="isSelected(row)" (checkedChange)="toggle(row, $event)" />
              </td>
            </ng-container>

            @for (col of columns(); track col.key; let c = $index) {
              <ng-container [cdkColumnDef]="col.key">
                <!-- The column names are known while rows load, so they stay as they are. -->
                <th cdk-header-cell *cdkHeaderCellDef [attr.data-numeric]="col.numeric ? '' : null" [attr.aria-sort]="ariaSort(col)" ruSkeletonSkip>
                  @if (col.sortable) {
                    <button type="button" class="ru-table-sort" [attr.data-active]="sort()?.key === col.key ? '' : null" (click)="sortBy(col)">
                      {{ col.label }}<ru-icon [icon]="sortIcon(col)" />
                    </button>
                  } @else {
                    {{ col.label }}
                  }
                </th>
                <td cdk-cell *cdkCellDef="let row" [attr.data-numeric]="col.numeric ? '' : null" [attr.data-label]="col.label">
                  @if (sampling()) {
                    {{ sample(row, c, col) }}
                  } @else if (cellFor(col.key); as cell) {
                    <ng-container *ngTemplateOutlet="cell.template; context: { $implicit: row }" />
                  } @else {
                    {{ valueOf(col, row) }}
                  }
                </td>
              </ng-container>
            }

            <tr cdk-header-row *cdkHeaderRowDef="shown(); sticky: true"></tr>
            <tr cdk-row *cdkRowDef="let row; columns: shown()" class="ru-table-row" [attr.data-selected]="isSelected(row) ? '' : null"></tr>
            <tr *cdkNoDataRow class="ru-table-empty">
              <td [attr.colspan]="shown().length">
                <ng-content select="ru-empty-state"><ru-empty-state variant="row" [icon]="emptyIcon" text="No rows yet" /></ng-content>
              </td>
            </tr>
          </table>
        </div>
      </div>
    </ng-template>
  `,
  styleUrl: './table.scss',
})
export class RuTable<T> {
  readonly data = input.required<readonly T[]>();
  readonly columns = input.required<readonly RuColumn<T>[]>();
  readonly look = input<RuTableLook>('lines');
  readonly density = input<'regular' | 'compact'>('regular');
  readonly narrow = input<RuTableNarrow>('scroll');
  readonly selectable = input(false, { transform: booleanAttribute });
  /** Identifies a row across data changes; defaults to the row itself. */
  readonly trackBy = input<(index: number, row: T) => unknown>((_, row) => row);
  readonly selection = model<readonly T[]>([]);
  readonly sort = model<RuSort | null>(null);

  private readonly cells = contentChildren(RuCell);
  private readonly skeleton = inject(RuAutoSkeleton);

  protected readonly emptyIcon = ruInbox;
  protected readonly shown = computed(() => [...(this.selectable() ? ['ru-select'] : []), ...this.columns().map((c) => c.key)]);

  /** Loading with no rows yet: the table lays out sample rows (their indexes) for the bones. */
  protected readonly sampling = computed(() => this.skeleton.loading() && this.data().length === 0);

  protected readonly rows = computed(() => {
    if (this.sampling()) return SAMPLES as unknown as readonly T[];
    const sort = this.sort();
    const col = sort && this.columns().find((c) => c.key === sort.key);
    if (!sort || !col) return [...this.data()];
    const sign = sort.dir === 'asc' ? 1 : -1;
    return [...this.data()].sort((a, b) => sign * compare(this.raw(col, a), this.raw(col, b)));
  });

  private readonly selected = computed(() => new Set(this.selection()));
  protected readonly allSelected = computed(() => this.data().length > 0 && this.data().every((r) => this.selected().has(r)));
  protected readonly someSelected = computed(() => !this.allSelected() && this.selection().length > 0);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private readonly injector = inject(Injector);

  constructor() {
    const destroyRef = inject(DestroyRef);
    // The zone is the body, so the pointer on the header (or the sticky header over scrolled rows)
    // lights no row.
    afterNextRender(() => {
      const zone = hoverZone(this.host.querySelector<HTMLElement>('tbody')!, 'tr.ru-table-row');
      destroyRef.onDestroy(() => zone.destroy());
    });
  }

  protected sample(row: number, col: number, column: RuColumn<T>): string {
    return sampleText(row, col, column.numeric);
  }

  protected isSelected(row: T): boolean {
    return this.selected().has(row);
  }

  protected toggle(row: T, on: boolean): void {
    this.selection.update((sel) => (on ? [...sel, row] : sel.filter((r) => r !== row)));
  }

  protected selectAll(on: boolean): void {
    this.selection.set(on ? [...this.data()] : []);
  }

  protected sortBy(col: RuColumn<T>): void {
    const current = this.sort();
    const dir = NEXT_SORT[current?.key === col.key ? current.dir : 'none'];
    const before = this.rowBoxes();
    this.sort.set(dir ? { key: col.key, dir } : null);
    if (!this.motion.instant()) afterNextRender(() => this.glide(before), { injector: this.injector });
  }

  private rowBoxes(): Map<HTMLElement, DOMRect> {
    const rows = [...this.host.querySelectorAll<HTMLElement>('tr.ru-table-row')];
    return new Map(rows.map((tr) => [tr, tr.getBoundingClientRect()]));
  }

  /**
   * FLIP after a sort: the CDK moves the row elements, so each one starts where it was drawn
   * (mid-glide included) and glides to its new place, blurred along the way (motion rule 3).
   * A gliding row gets the table's backing (`data-gliding`), so rows that cross cover each other
   * instead of mixing their text.
   */
  private glide(before: Map<HTMLElement, DOMRect>): void {
    const rows = [...before.keys()].filter((tr) => tr.isConnected);
    rows.forEach((tr) => tr.getAnimations().forEach((a) => a.cancel()));
    const duration = this.motion.ms(RU_DURATION.move);
    rows
      .map((tr) => ({ tr, old: before.get(tr)!, now: tr.getBoundingClientRect() }))
      .filter(({ old, now }) => Math.abs(old.top - now.top) >= 1 || Math.abs(old.left - now.left) >= 1)
      .forEach(({ tr, old, now }) => {
        tr.setAttribute('data-gliding', '');
        const glide = tr.animate([{ transform: `translate(${old.left - now.left}px, ${old.top - now.top}px)` }, { transform: 'none' }], {
          duration,
          easing: RU_EASE.io,
        });
        // A cancelled glide is replaced by the next one, which clears the mark when it finishes.
        glide.onfinish = () => tr.removeAttribute('data-gliding');
        motionBlur(tr, duration, 1.2, 'y');
      });
  }

  protected sortIcon(col: RuColumn<T>) {
    const sort = this.sort();
    if (sort?.key !== col.key) return ruChevronsUpDown;
    return sort.dir === 'asc' ? ruArrowUp : ruArrowDown;
  }

  protected ariaSort(col: RuColumn<T>): string | null {
    if (!col.sortable) return null;
    const sort = this.sort();
    return sort?.key === col.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
  }

  protected cellFor(key: string): RuCell | undefined {
    return this.cells().find((c) => c.key() === key);
  }

  protected valueOf(col: RuColumn<T>, row: T): string {
    const v = this.raw(col, row);
    if (v == null) return '';
    if (v instanceof Date) return v.toLocaleDateString();
    return typeof v === 'number' ? v.toLocaleString() : v;
  }

  private raw(col: RuColumn<T>, row: T): Value {
    return col.value ? col.value(row) : ((row as Record<string, unknown>)[col.key] as Value);
  }
}
