import { CdkTableModule } from '@angular/cdk/table';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  LOCALE_ID,
  model,
  output,
  TemplateRef,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';

import { sampleRows, sampleText } from './placeholder';
import { RubyCheckbox } from '../choice/checkbox';
import { RubyEmptyState } from '../feedback/empty-state';
import { cancelAnimations } from '../foundations/dom';
import { RubyFuse } from '../foundations/fuse/fuse';
import { hoverZone } from '../foundations/interactions/hover-zone';
import { RUBY_EASE } from '../foundations/motion/easing';
import { motionBlur } from '../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import {
  rubyArrowDown,
  rubyArrowUp,
  rubyChevronsUpDown,
  RubyIcon,
  type RubyIconData,
  rubyInbox,
} from '../icons';
import { RubyScrollFade } from '../layout/scroll-fade';
import { injectRubyLabels } from '../services/labels';

/** Elements inside a row that handle their own clicks. */
const ROW_CONTROLS =
  'a, button, input, select, textarea, label, [role="checkbox"], ruby-checkbox, [contenteditable]';

export interface RubyColumn<T> {
  readonly key: Extract<keyof T, string>;
  /** CSS width reserved for this column. */
  readonly width?: string;
  readonly label: string;
  /** Right-aligned with tabular numbers. */
  readonly numeric?: boolean;
  readonly sortable?: boolean;
  /** The value shown and sorted on. Defaults to `row[key]`. */
  readonly value?: (row: T) => string | number | Date | null | undefined;
}

export interface RubySort {
  readonly key: string;
  readonly dir: 'asc' | 'desc';
}

/**
 * - `lines`: rows on the ground (0), separated by row lines; the header is plain text.
 * - `panel`: the table sits in a −1 panel with its header one step deeper (−2).
 * - `pills`: no lines; hover and selection are rounded fills, so dense data stays calm. Neighbouring
 *   selected rows fuse into one fill (`ruby-fuse`).
 */
export type RubyTableLook = 'lines' | 'panel' | 'pills';

/** Below 520px wide: `scroll` sideways with fading edges, or `stack` each row as a block of label/value pairs. */
export type RubyTableNarrow = 'scroll' | 'stack';

/**
 * A custom cell for one column; the row is the implicit context.
 *
 *   <ng-template rubyCell="status" let-row><ruby-status-dot … /></ng-template>
 */
@Directive({ selector: 'ng-template[rubyCell]' })
export class RubyCell<T = unknown> {
  readonly key = input.required<string>({ alias: 'rubyCell' });
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);
}

@Directive({ selector: 'ng-template[rubyCell][rubyCellOf]' })
export class RubyCellOf<T> {
  static ngTemplateContextGuard<T>(
    _dir: RubyCellOf<T>,
    _context: unknown,
  ): _context is { $implicit: T } {
    return true;
  }
  readonly rows = input.required<readonly T[]>({ alias: 'rubyCellOf' });
}

/** The column is the implicit context of a custom header. */
@Directive({ selector: 'ng-template[rubyHeaderCell]' })
export class RubyHeaderCell<T = unknown> {
  readonly key = input.required<string>({ alias: 'rubyHeaderCell' });
  readonly template = inject<TemplateRef<{ $implicit: RubyColumn<T> }>>(TemplateRef);
}

type Value = string | number | Date | null | undefined;

const compare = (a: Value, b: Value, locale: string): number => {
  if (a == null || b == null) {
    if (a == null) {
      if (b == null) {
        return 0;
      }
      return 1;
    }
    return -1;
  }
  if (typeof a === 'string' || typeof b === 'string') {
    return String(a).localeCompare(String(b), locale, { numeric: true });
  }
  return +a - +b;
};

const SAMPLES = sampleRows();

const NEXT_SORT: Record<'none' | RubySort['dir'], RubySort['dir'] | null> = {
  none: 'asc',
  asc: 'desc',
  desc: null,
};

/**
 * A data table on the CDK table: sticky header, sortable columns, row selection and tabular numbers.
 *
 *   <ruby-table [data]="rows" [columns]="cols" selectable [(selection)]="picked" [(sort)]="sort">
 *     <ng-template rubyCell="cost" let-row>{{ row.cost | currency }}</ng-template>
 *   </ruby-table>
 *
 * Set `--table-max-h` to scroll inside the table under a sticky header. Rows sort in the table;
 * bind `sort` to read or set the order. The header checkbox selects all rows, or clears them.
 *
 * `loading` draws the rows as skeleton bones (the auto skeleton; `rubySkeletonDelay` and
 * `rubySkeletonMinDuration` tune it). With no rows yet, the table lays out sample rows under the
 * bones; pass sample data instead for bones closer to the real cells. With no rows and not
 * loading, the table shows an empty state; project your own `ruby-empty-state` to change it.
 */
@Component({
  selector: 'ruby-table',
  imports: [
    CdkTableModule,
    NgTemplateOutlet,
    RubyCheckbox,
    RubyFuse,
    RubyIcon,
    RubyShape,
    RubyLayer,
    RubyScrollFade,
    RubyEmptyState,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    {
      directive: RubyAutoSkeleton,
      inputs: [
        'rubySkeleton: loading',
        'rubySkeletonDelay',
        'rubySkeletonMinDuration',
        'rubySkeletonFrom',
      ],
    },
  ],
  host: {
    class: 'ruby-table',
    '[attr.data-look]': 'look()',
    '[attr.data-density]': 'density()',
    '[attr.data-narrow]': 'narrow()',
    '[attr.data-selectable]': 'selectable() ? "" : null',
  },
  template: `
    @if (look() === 'panel') {
      <div
        class="ruby-table-panel"
        rubyShape
        rubyLayer="-1"
        ><ng-container *ngTemplateOutlet="table"
      /></div>
    } @else {
      <ng-container *ngTemplateOutlet="table" />
    }

    <ng-template #table>
      <div
        class="ruby-table-scroll"
        rubyScrollFade
      >
        <div class="ruby-table-inner">
          @if (look() === 'panel') {
            <div
              class="ruby-table-well"
              rubyShape
              rubyLayer="-1"
              aria-hidden="true"
            ></div>
          } @else if (look() === 'pills') {
            <ruby-fuse
              items="tr.ruby-table-row"
              on="[data-selected]"
              paint="tint"
            />
          }
          <table
            cdk-table
            [dataSource]="rows()"
            [trackBy]="trackBy()"
          >
            <ng-container cdkColumnDef="ruby-select">
              <th
                cdk-header-cell
                *cdkHeaderCellDef
                class="ruby-table-select"
              >
                <ruby-checkbox
                  [attr.aria-label]="labels.selectAllRows"
                  [checked]="allSelected()"
                  [indeterminate]="someSelected()"
                  (checkedChange)="selectAll($event)"
                />
              </th>
              <td
                cdk-cell
                *cdkCellDef="let row"
                class="ruby-table-select"
              >
                <ruby-checkbox
                  [attr.aria-label]="labels.selectRow"
                  [checked]="isSelected(row)"
                  (checkedChange)="toggle(row, $event)"
                />
              </td>
            </ng-container>

            @for (col of columns(); track col.key; let c = $index) {
              <ng-container [cdkColumnDef]="col.key">
                <!-- The column names are known while rows load, so they stay as they are. -->
                <th
                  cdk-header-cell
                  *cdkHeaderCellDef
                  [style.width]="col.width"
                  [attr.data-numeric]="col.numeric ? '' : null"
                  [attr.aria-sort]="ariaSort(col)"
                  rubySkeletonSkip
                >
                  <ng-template #label>
                    @if (headerFor(col.key); as header) {
                      <ng-container
                        *ngTemplateOutlet="header.template; context: { $implicit: col }"
                      />
                    } @else {
                      {{ col.label }}
                    }
                  </ng-template>
                  @if (col.sortable) {
                    <button
                      type="button"
                      class="ruby-table-sort"
                      [attr.data-active]="sort()?.key === col.key ? '' : null"
                      (click)="sortBy(col)"
                    >
                      <ng-container *ngTemplateOutlet="label" /><ruby-icon [icon]="sortIcon(col)" />
                    </button>
                  } @else {
                    <ng-container *ngTemplateOutlet="label" />
                  }
                </th>
                <td
                  cdk-cell
                  *cdkCellDef="let row"
                  [attr.data-numeric]="col.numeric ? '' : null"
                  [attr.data-label]="col.label"
                >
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

            <tr
              cdk-header-row
              rubySkeletonSkip
              *cdkHeaderRowDef="shown(); sticky: true"
            ></tr>
            <tr
              cdk-row
              *cdkRowDef="let row; columns: shown()"
              class="ruby-table-row"
              [attr.data-selected]="isSelected(row) ? '' : null"
              (click)="rowClick($event, row)"
            ></tr>
            <tr
              *cdkNoDataRow
              class="ruby-table-empty"
            >
              <td [attr.colspan]="shown().length">
                <ng-content select="ruby-empty-state"
                  ><ruby-empty-state
                    variant="row"
                    [icon]="emptyIcon"
                    [text]="labels.noRows"
                /></ng-content>
              </td>
            </tr>
          </table>
        </div>
      </div>
    </ng-template>
  `,
  styleUrl: './table.scss',
})
export class RubyTable<T> {
  private readonly locale = inject(LOCALE_ID);
  protected readonly labels = injectRubyLabels();
  readonly data = input.required<readonly T[]>();
  readonly columns = input.required<ReadonlyArray<RubyColumn<T>>>();
  readonly look = input<RubyTableLook>('lines');
  readonly density = input<'regular' | 'compact'>();
  readonly narrow = input<RubyTableNarrow>('scroll');
  readonly selectable = input(false, { transform: booleanAttribute });
  /** Identifies a row across data changes; defaults to the row itself. */
  readonly trackBy = input<(index: number, row: T) => unknown>((_, row) => row);
  /** Stable selection identity when the server returns new row objects. */
  readonly rowKey = input<(row: T) => unknown>((row) => row);
  readonly sortMode = input<'client' | 'server'>('client');
  readonly rowActivate = output<T>();
  readonly selection = model<readonly T[]>([]);
  readonly sort = model<RubySort | null>(null);

  private readonly headers = contentChildren(RubyHeaderCell);
  private readonly cells = contentChildren(RubyCell);
  private readonly skeleton = inject(RubyAutoSkeleton);

  protected readonly emptyIcon = rubyInbox;
  protected readonly shown = computed(() => [
    ...(this.selectable() ? ['ruby-select'] : []),
    ...this.columns().map((c) => c.key),
  ]);

  /** Loading with no rows yet: the table lays out sample rows (their indexes) for the bones. */
  protected readonly sampling = computed(() => this.skeleton.loading() && this.data().length === 0);

  protected readonly rows = computed(() => {
    if (this.sampling()) {
      const placeholders: readonly unknown[] = SAMPLES;
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- CDK requires one row type. The skeleton branch renders only indexes and blocks selection.
      return placeholders as readonly T[];
    }
    const sort = this.sort();
    const col = sort && this.columns().find((c) => c.key === sort.key);
    if (this.sortMode() === 'server' || !sort || !col) {
      return [...this.data()];
    }
    const sign = sort.dir === 'asc' ? 1 : -1;
    return [...this.data()].sort(
      (a, b) => sign * compare(this.raw(col, a), this.raw(col, b), this.locale),
    );
  });

  private readonly selected = computed(() => new Set(this.selection().map(this.rowKey())));
  protected readonly allSelected = computed(
    () => this.data().length > 0 && this.data().every((r) => this.isSelected(r)),
  );
  protected readonly someSelected = computed(
    () => !this.allSelected() && this.data().some((row) => this.isSelected(row)),
  );

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private readonly injector = inject(Injector);

  constructor() {
    effect(() => {
      const key = this.rowKey();
      const rows = this.data();
      untracked(() => {
        const selected = this.selection();
        if (selected.length === 0) {
          return;
        }
        const current = new Map(rows.map((row) => [key(row), row]));
        const refreshed = selected.map((row) => current.get(key(row)) ?? row);
        if (refreshed.some((row, i) => row !== selected[i])) {
          this.selection.set(refreshed);
        }
      });
    });
    const destroyRef = inject(DestroyRef);
    // The zone is the body, so the pointer on the header (or the sticky header over scrolled rows)
    // lights no row.
    afterNextRender(() => {
      const zone = hoverZone(this.host.querySelector<HTMLElement>('tbody')!, 'tr.ruby-table-row');
      destroyRef.onDestroy(() => zone.destroy());
    });
  }

  protected sample(row: number, col: number, column: RubyColumn<T>): string {
    return sampleText(row, col, column.numeric);
  }

  protected isSelected(row: T): boolean {
    return !this.sampling() && this.selected().has(this.rowKey()(row));
  }

  protected toggle(row: T, on: boolean): void {
    const key = this.rowKey();
    this.selection.update((sel) => (on ? [...sel, row] : sel.filter((r) => key(r) !== key(row))));
  }

  /**
   * A selectable row lights up as a whole, so a click anywhere on it selects it. Clicks on a control
   * inside the row, and the end of a text selection, are left alone.
   */
  protected rowClick(event: MouseEvent, row: T): void {
    const target = requireElement(event.target, Element);
    const selecting = Boolean(target.ownerDocument.getSelection()?.toString());
    if (this.sampling() || selecting || target.closest(ROW_CONTROLS)) {
      return;
    }
    this.rowActivate.emit(row);
    if (this.selectable()) {
      this.toggle(row, !this.isSelected(row));
    }
  }

  protected selectAll(on: boolean): void {
    const key = this.rowKey();
    const visible = new Set(this.data().map(key));
    const hidden = this.selection().filter((row) => !visible.has(key(row)));
    this.selection.set(on ? [...hidden, ...this.data()] : hidden);
  }

  protected sortBy(col: RubyColumn<T>): void {
    const current = this.sort();
    const dir = NEXT_SORT[current?.key === col.key ? current.dir : 'none'];
    const before = this.sortMode() === 'client' && !this.motion.instant() ? this.rowBoxes() : null;
    this.sort.set(dir !== null ? { key: col.key, dir } : null);
    if (before) {
      afterNextRender(() => this.glide(before), { injector: this.injector });
    }
  }

  private rowBoxes(): Map<HTMLElement, DOMRect> {
    const rows = [...this.host.querySelectorAll<HTMLElement>('tr.ruby-table-row')];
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
    rows.forEach((tr) => cancelAnimations(tr));
    const duration = this.motion.ms(RUBY_DURATION.move);
    rows
      .map((tr) => ({ tr, old: before.get(tr)!, now: tr.getBoundingClientRect() }))
      .filter(
        ({ old, now }) => Math.abs(old.top - now.top) >= 1 || Math.abs(old.left - now.left) >= 1,
      )
      .forEach(({ tr, old, now }) => {
        tr.setAttribute('data-gliding', '');
        const glide = tr.animate(
          [
            { transform: `translate(${old.left - now.left}px, ${old.top - now.top}px)` },
            { transform: 'none' },
          ],
          {
            duration,
            easing: RUBY_EASE.io,
          },
        );
        // A cancelled glide is replaced by the next one, which clears the mark when it finishes.
        glide.onfinish = () => tr.removeAttribute('data-gliding');
        motionBlur(tr, duration, 1.2, 'y');
      });
  }

  protected sortIcon(col: RubyColumn<T>): RubyIconData {
    const sort = this.sort();
    if (sort?.key !== col.key) {
      return rubyChevronsUpDown;
    }
    return sort.dir === 'asc' ? rubyArrowUp : rubyArrowDown;
  }

  protected ariaSort(col: RubyColumn<T>): string | null {
    if (col.sortable !== true) {
      return null;
    }
    const sort = this.sort();
    if (sort?.key === col.key) {
      if (sort.dir === 'asc') {
        return 'ascending';
      }
      return 'descending';
    }
    return 'none';
  }

  protected headerFor(key: string): RubyHeaderCell | undefined {
    return this.headers().find((c) => c.key() === key);
  }

  protected cellFor(key: string): RubyCell | undefined {
    return this.cells().find((c) => c.key() === key);
  }

  protected valueOf(col: RubyColumn<T>, row: T): string {
    const v = this.raw(col, row);
    if (v == null) {
      return '';
    }
    if (v instanceof Date) {
      return v.toLocaleDateString(this.locale);
    }
    return typeof v === 'number' ? v.toLocaleString(this.locale) : v;
  }

  private raw(col: RubyColumn<T>, row: T): Value {
    if (col.value) {
      return col.value(row);
    }
    const value: unknown = Reflect.get(Object(row), col.key);
    if (
      value == null ||
      typeof value === 'string' ||
      typeof value === 'number' ||
      value instanceof Date
    ) {
      return value;
    }
    return String(value);
  }
}

export const RubyTableImports = [RubyTable, RubyCell, RubyCellOf, RubyHeaderCell] as const;
