import { CdkTableModule } from '@angular/cdk/table';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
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
import { injectRubyDefaults } from '../foundations/config/defaults';
import { injectRubyLocale, rubyDateFormat, rubyNumberFormat } from '../foundations/config/locale';
import { cancelAnimations, listen } from '../foundations/dom';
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

/**
 * One column. `key` names a property of the row. Name extra keys in `K` for columns that are not
 * row properties, such as a computed total (give it a `value`) or an actions cell (give it a
 * `rubyCell`): `RubyColumn<Order, 'total' | 'actions'>`. Row keys stay checked either way.
 */
export interface RubyColumn<T, K extends string = never> {
  readonly key: Extract<keyof T, string> | K;
  /** CSS width reserved for this column. */
  readonly width?: string;
  readonly label: string;
  /** Right-aligned with tabular numbers. */
  readonly numeric?: boolean;
  readonly sortable?: boolean;
  /** The value shown and sorted on. Defaults to `row[key]`. */
  readonly value?: (row: T) => string | number | Date | null | undefined;
  /** Orders two rows ascending, for a client sort. Defaults to comparing `value`. */
  readonly compare?: (a: T, b: T) => number;
  /** Keeps the column in view at the start or end edge while the table scrolls sideways. */
  readonly sticky?: 'start' | 'end';
}

/** Any column of a table of `T`, extra keys included. */
type AnyColumn<T> = RubyColumn<T, string>;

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

/** `multiple` (default) keeps any number of rows selected; `single` keeps at most one. */
export type RubyTableSelectionMode = 'single' | 'multiple';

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
  readonly template = inject<TemplateRef<{ $implicit: AnyColumn<T> }>>(TemplateRef);
}

/**
 * The detail shown under a row whose key is in the table's `expanded` keys. Bind
 * `[rubyExpandedRowOf]="rows"` to type `let-row`.
 *
 *   <ng-template rubyExpandedRow [rubyExpandedRowOf]="rows" let-row>{{ row.notes }}</ng-template>
 */
@Directive({ selector: 'ng-template[rubyExpandedRow]' })
export class RubyExpandedRow<T = unknown> {
  static ngTemplateContextGuard<T>(
    _dir: RubyExpandedRow<T>,
    _context: unknown,
  ): _context is { $implicit: T } {
    return true;
  }
  readonly rows = input<readonly T[]>([], { alias: 'rubyExpandedRowOf' });
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);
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

interface RangeAnchor<T> {
  readonly key: unknown;
  readonly base: readonly T[];
  readonly picked: readonly unknown[];
}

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
    '[attr.data-selectable]': 'selectable() && selectOnRowClick() ? "" : null',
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
            [multiTemplateDataRows]="!!expandedRow()"
          >
            <ng-container
              cdkColumnDef="ruby-select"
              [sticky]="stickyStart()"
            >
              <th
                cdk-header-cell
                *cdkHeaderCellDef
                class="ruby-table-select"
                [attr.data-sticky]="stickyStart() ? 'start' : null"
              >
                @if (selectionMode() === 'multiple') {
                  <ruby-checkbox
                    [attr.aria-label]="labels.selectAllRows"
                    [checked]="allSelected()"
                    [indeterminate]="someSelected()"
                    [disabled]="!selectableRows().length"
                    (checkedChange)="selectAll($event)"
                  />
                }
              </th>
              <td
                cdk-cell
                *cdkCellDef="let row"
                class="ruby-table-select"
                [attr.data-sticky]="stickyStart() ? 'start' : null"
              >
                <ruby-checkbox
                  [attr.aria-label]="labels.selectRow"
                  [checked]="isSelected(row)"
                  [disabled]="!canSelect(row)"
                  (checkedChange)="pick(row, $event)"
                />
              </td>
            </ng-container>

            <ng-container cdkColumnDef="ruby-detail">
              <td
                cdk-cell
                *cdkCellDef="let row"
                [attr.colspan]="shown().length"
              >
                @if (expandedRow(); as detail) {
                  <ng-container *ngTemplateOutlet="detail.template; context: { $implicit: row }" />
                }
              </td>
            </ng-container>

            @for (col of columns(); track col.key; let c = $index) {
              <ng-container
                [cdkColumnDef]="col.key"
                [sticky]="col.sticky === 'start'"
                [stickyEnd]="col.sticky === 'end'"
              >
                <!-- The column names are known while rows load, so they stay as they are. -->
                <th
                  cdk-header-cell
                  *cdkHeaderCellDef
                  [style.width]="col.width"
                  [attr.data-sticky]="col.sticky"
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
                  [attr.data-sticky]="col.sticky"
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
              [attr.data-unselectable]="selectable() && !canSelect(row) ? '' : null"
              [attr.data-expanded]="isExpanded(row) ? '' : null"
              (mousedown)="rowPress($event)"
              (click)="rowClick($event, row)"
            ></tr>
            <tr
              cdk-row
              *cdkRowDef="let row; columns: detailColumns; when: showDetail"
              class="ruby-table-detail"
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
  private readonly locale = injectRubyLocale();
  protected readonly labels = injectRubyLabels();
  readonly data = input.required<readonly T[]>();
  readonly columns = input.required<ReadonlyArray<AnyColumn<T>>>();
  readonly look = input<RubyTableLook>('lines');
  readonly density = input<'regular' | 'compact'>();
  readonly narrow = input<RubyTableNarrow>('scroll');
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly selectionMode = input<RubyTableSelectionMode>('multiple');
  /** A click on a row outside its controls toggles its selection. `rowActivate` fires either way. */
  readonly selectOnRowClick = input(injectRubyDefaults('table').selectOnRowClick ?? true, {
    transform: booleanAttribute,
  });
  /** Rows that may be selected. Others get a disabled checkbox and stay out of select-all and ranges. */
  readonly rowSelectable = input<(row: T) => boolean>(() => true);
  /** Identifies a row across data changes; defaults to the row itself. */
  readonly trackBy = input<(index: number, row: T) => unknown>((_, row) => row);
  /** Stable selection identity when the server returns new row objects. */
  readonly rowKey = input<(row: T) => unknown>((row) => row);
  readonly sortMode = input<'client' | 'server'>('client');
  readonly rowActivate = output<T>();
  readonly selection = model<readonly T[]>([]);
  readonly sort = model<RubySort | null>(null);
  /** The `rowKey` of each row that shows its `rubyExpandedRow` detail. */
  readonly expanded = model<readonly unknown[]>([]);

  private readonly headers = contentChildren(RubyHeaderCell);
  private readonly cells = contentChildren(RubyCell);
  protected readonly expandedRow = contentChild(RubyExpandedRow);
  private readonly skeleton = inject(RubyAutoSkeleton);

  protected readonly emptyIcon = rubyInbox;
  protected readonly shown = computed(() => [
    ...(this.selectable() ? ['ruby-select'] : []),
    ...this.columns().map((c) => c.key),
  ]);
  protected readonly detailColumns = ['ruby-detail'];
  /** A sticky first data column keeps the checkboxes in view beside it. */
  protected readonly stickyStart = computed(() => this.columns().some((c) => c.sticky === 'start'));

  /** Loading with no rows yet: the table lays out sample rows (their indexes) for the bones. */
  protected readonly sampling = computed(() => this.skeleton.loading() && this.data().length === 0);

  protected readonly rows = computed(() => {
    if (this.sampling()) {
      const placeholders: readonly unknown[] = SAMPLES;
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- CDK requires one row type. The skeleton branch renders only indexes and blocks selection.
      return placeholders as readonly T[];
    }
    // A new array re-renders the rows, so the CDK adds and removes detail rows.
    this.openKeys();
    const sort = this.sort();
    const col = sort && this.columns().find((c) => c.key === sort.key);
    if (this.sortMode() === 'server' || !sort || !col) {
      return [...this.data()];
    }
    const sign = sort.dir === 'asc' ? 1 : -1;
    const locale = this.locale();
    const order =
      col.compare ?? ((a: T, b: T) => compare(this.raw(col, a), this.raw(col, b), locale));
    return [...this.data()].sort((a, b) => sign * order(a, b));
  });

  private readonly selected = computed(() => new Set(this.selection().map(this.rowKey())));
  private readonly openKeys = computed(() => new Set(this.expanded()));
  /** Rows of the current page that select-all and ranges may pick. */
  protected readonly selectableRows = computed(() =>
    this.data().filter((row) => this.rowSelectable()(row)),
  );
  protected readonly allSelected = computed(
    () =>
      this.selectableRows().length > 0 && this.selectableRows().every((r) => this.isSelected(r)),
  );
  protected readonly someSelected = computed(
    () => !this.allSelected() && this.selectableRows().some((row) => this.isSelected(row)),
  );

  // Shift-click and Shift+Space extend from the last row toggled alone. Shrinking a range keeps the
  // picks made before it (`base`), as in the listbox. `picked` holds the keys this table last wrote,
  // so a selection the app changed since then drops the anchor instead of bringing old picks back.
  private anchor?: RangeAnchor<T>;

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
      // Capture a Shift range on a row checkbox before the checkbox toggles itself.
      const capture = { capture: true, destroyRef };
      listen<MouseEvent>(this.host, 'click', (event) => this.checkboxRange(event), capture);
      listen<KeyboardEvent>(
        this.host,
        'keydown',
        (event) => {
          if (event.key === ' ') {
            this.checkboxRange(event);
          }
        },
        capture,
      );
    });
  }

  /** The CDK calls this unbound, for each row, when the rows change. */
  protected readonly showDetail = (_index: number, row: T): boolean => this.isExpanded(row);

  protected sample(row: number, col: number, column: AnyColumn<T>): string {
    return sampleText(row, col, column.numeric);
  }

  protected isSelected(row: T): boolean {
    return !this.sampling() && this.selected().has(this.rowKey()(row));
  }

  protected canSelect(row: T): boolean {
    return !this.sampling() && this.rowSelectable()(row);
  }

  protected isExpanded(row: T): boolean {
    return !this.sampling() && this.openKeys().has(this.rowKey()(row));
  }

  /** A row toggled alone, by its checkbox or a row click. It becomes the anchor of the next range. */
  protected pick(row: T, on: boolean): void {
    if (!this.canSelect(row)) {
      return;
    }
    const key = this.rowKey();
    if (this.selectionMode() === 'single') {
      this.selection.set(on ? [row] : this.selection().filter((r) => key(r) !== key(row)));
      return;
    }
    this.selection.update((sel) => (on ? [...sel, row] : sel.filter((r) => key(r) !== key(row))));
    const base = this.selection();
    this.anchor = { key: key(row), base, picked: base.map(key) };
  }

  /** The anchor, unless the selection changed outside this table since it was set. */
  private liveAnchor(): RangeAnchor<T> | undefined {
    const anchor = this.anchor;
    const now = this.selection().map(this.rowKey());
    const same =
      anchor?.picked.length === now.length && now.every((k, i) => k === anchor.picked[i]);
    if (!same) {
      this.anchor = undefined;
    }
    return this.anchor;
  }

  /** Selects the selectable rows between the anchor and `row`, in the order shown. */
  private extendTo(row: T): boolean {
    const anchor = this.liveAnchor();
    if (this.selectionMode() !== 'multiple' || !anchor || !this.canSelect(row)) {
      return false;
    }
    const key = this.rowKey();
    const order = this.rows().filter((r) => this.canSelect(r));
    const from = order.findIndex((r) => key(r) === anchor.key);
    const to = order.findIndex((r) => key(r) === key(row));
    if (from < 0 || to < 0) {
      return false;
    }
    const range = order.slice(Math.min(from, to), Math.max(from, to) + 1);
    const inRange = new Set(range.map(key));
    // A refresh swaps row objects in the selection; take the base rows from it by key.
    const current = new Map(this.selection().map((r) => [key(r), r]));
    const next = [
      ...anchor.base.map((r) => current.get(key(r)) ?? r).filter((r) => !inRange.has(key(r))),
      ...range,
    ];
    this.selection.set(next);
    this.anchor = { ...anchor, picked: next.map(key) };
    return true;
  }

  /** The row of an event on this table's own body, not on a table nested in a detail row. */
  private rowOf(target: Element): T | undefined {
    const tr = target.closest('tr');
    const body = this.host.querySelector('table')?.tBodies[0];
    if (!tr || tr.parentElement !== body || !tr.classList.contains('ruby-table-row')) {
      return undefined;
    }
    const index = [...body.rows].filter((r) => r.classList.contains('ruby-table-row')).indexOf(tr);
    return this.rows()[index];
  }

  private checkboxRange(event: MouseEvent | KeyboardEvent): void {
    const target = requireElement(event.target, Element);
    const cell = target.closest('td.ruby-table-select');
    const row = event.shiftKey && cell && !this.sampling() ? this.rowOf(cell) : undefined;
    if (row !== undefined && this.extendTo(row)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  /** Keeps a Shift-click on a selectable row from also selecting text. */
  protected rowPress(event: MouseEvent): void {
    const target = requireElement(event.target, Element);
    if (event.shiftKey && this.rowSelects() && this.liveAnchor() && !target.closest(ROW_CONTROLS)) {
      event.preventDefault();
    }
  }

  private rowSelects(): boolean {
    return this.selectable() && this.selectOnRowClick() && this.selectionMode() === 'multiple';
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
    if (event.shiftKey && this.rowSelects() && this.extendTo(row)) {
      return;
    }
    this.rowActivate.emit(row);
    if (this.selectable() && this.selectOnRowClick()) {
      this.pick(row, !this.isSelected(row));
    }
  }

  /** Toggles the selectable rows of the current page; selections elsewhere stay. */
  protected selectAll(on: boolean): void {
    const key = this.rowKey();
    const visible = new Set(this.selectableRows().map(key));
    const kept = this.selection().filter((row) => !visible.has(key(row)));
    this.selection.set(on ? [...kept, ...this.selectableRows()] : kept);
    this.anchor = undefined;
  }

  protected sortBy(col: AnyColumn<T>): void {
    const current = this.sort();
    const dir = NEXT_SORT[current?.key === col.key ? current.dir : 'none'];
    const before = this.sortMode() === 'client' && !this.motion.instant() ? this.rowBoxes() : null;
    this.sort.set(dir !== null ? { key: col.key, dir } : null);
    if (before) {
      afterNextRender(() => this.glide(before), { injector: this.injector });
    }
  }

  private rowBoxes(): Map<HTMLElement, DOMRect> {
    const rows = [
      ...this.host.querySelectorAll<HTMLElement>('tr:is(.ruby-table-row, .ruby-table-detail)'),
    ];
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

  protected sortIcon(col: AnyColumn<T>): RubyIconData {
    const sort = this.sort();
    if (sort?.key !== col.key) {
      return rubyChevronsUpDown;
    }
    return sort.dir === 'asc' ? rubyArrowUp : rubyArrowDown;
  }

  protected ariaSort(col: AnyColumn<T>): string | null {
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

  protected valueOf(col: AnyColumn<T>, row: T): string {
    const v = this.raw(col, row);
    if (v == null) {
      return '';
    }
    if (v instanceof Date) {
      return rubyDateFormat(this.locale()).format(v);
    }
    return typeof v === 'number' ? rubyNumberFormat(this.locale()).format(v) : v;
  }

  private raw(col: AnyColumn<T>, row: T): Value {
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

export const RubyTableImports = [
  RubyTable,
  RubyCell,
  RubyCellOf,
  RubyHeaderCell,
  RubyExpandedRow,
] as const;
