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
  contentChild,
  contentChildren,
  inject,
  input,
  model,
  signal,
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
import { RuIcon, ruArrowDown, ruArrowUp, ruChevronRight, ruChevronsUpDown, ruColumns3, ruInbox, ruSearch, ruSearchX } from '../icons';
import { RuButton } from '../actions/button';
import { RuField, RuInput } from '../fields/field';
import { RU_MENU } from '../overlays/menu';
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
  /** Listed in the column menu so it can be hidden (true). False keeps it always shown. */
  readonly hideable?: boolean;
  /** Stays in view while the table scrolls sideways: at the start or the end. */
  readonly pin?: 'start' | 'end';
  /** Width in px to start from; a resizable table lets the user change it. */
  readonly width?: number;
  /** The narrowest a resize may make it (64px). */
  readonly minWidth?: number;
  /** The filter field searches this column (true). */
  readonly filterable?: boolean;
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

/**
 * The content shown under an expanded row; the row is the implicit context. Giving one makes the
 * rows expandable.
 *
 *   <ng-template ruRowDetail let-row><p>{{ row.notes }}</p></ng-template>
 */
@Directive({ selector: 'ng-template[ruRowDetail]' })
export class RuRowDetail<T = unknown> {
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);
}

/**
 * Extra controls for the table's toolbar, next to the filter field and the column menu.
 *
 *   <div ruTableToolbar><button ruButton size="sm">Export</button></div>
 */
@Directive({ selector: '[ruTableToolbar]', host: { class: 'ru-table-toolbar-slot' } })
export class RuTableToolbar {}

type Value = string | number | Date | null | undefined;

/** Keyboard step for a focused resize handle, in px (Shift: x4). */
const RESIZE_STEP = 16;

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
  imports: [CdkTableModule, NgTemplateOutlet, RuCheckbox, RuFuse, RuIcon, RuShape, RuLayer, RuScrollFade, RuEmptyState, RuButton, RuField, RuInput, RU_MENU],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: RuAutoSkeleton, inputs: ['ruSkeleton: loading', 'ruSkeletonDelay', 'ruSkeletonMinDuration'] }],
  host: {
    class: 'ru-table',
    '[attr.data-look]': 'look()',
    '[attr.data-density]': 'density()',
    '[attr.data-narrow]': 'narrow()',
    '[attr.data-resizing]': 'resizing() ? "" : null',
  },
  template: `
    @if (toolbar()) {
      <div class="ru-table-toolbar">
        @if (filterable()) {
          <ru-field class="ru-table-filter">
            <ru-icon [icon]="searchIcon" />
            <input ruInput type="search" [placeholder]="filterPlaceholder()" [attr.aria-label]="filterPlaceholder()" [value]="filter()" (input)="filter.set($any($event.target).value)" (keydown.escape)="filter.set('')" />
          </ru-field>
        }
        <ng-content select="[ruTableToolbar]" />
        @if (columnMenu()) {
          <button ruButton size="sm" variant="raised" class="ru-table-columns" [icon]="columnsIcon" [ruMenuTrigger]="columnList" ruMenuTriggerPlacement="bottom-end">Columns</button>
          <ng-template #columnList>
            <ru-menu>
              <div ruMenuLabel>Show columns</div>
              @for (col of hideableColumns(); track col.key) {
                <button ruMenuItemCheckbox [checked]="!hidden().has(col.key)" (checkedChange)="showColumn(col.key, $event)">{{ col.label }}</button>
              }
            </ru-menu>
          </ng-template>
        }
      </div>
    }
    @if (look() === 'panel') {
      <div class="ru-table-panel" ruShape ruLayer="1"><ng-container *ngTemplateOutlet="table" /></div>
    } @else {
      <ng-container *ngTemplateOutlet="table" />
    }

    <ng-template #table>
      <div class="ru-table-scroll" ruScrollFade [ruScrollFadeMask]="!pinned()">
        <div class="ru-table-inner">
          @if (look() === 'panel') {
            <div class="ru-table-well" ruShape ruLayer="-2" aria-hidden="true"></div>
          } @else if (look() === 'pills') {
            <ru-fuse items="tr.ru-table-row" on="[data-selected]" paint="tint" />
          }
          <table cdk-table [dataSource]="rows()" [trackBy]="trackBy()" [multiTemplateDataRows]="!!detail()">
            <ng-container cdkColumnDef="ru-expand" [sticky]="pinnedStart()">
              <th cdk-header-cell *cdkHeaderCellDef class="ru-table-expand" aria-label="Details"></th>
              <td cdk-cell *cdkCellDef="let row" class="ru-table-expand">
                <button
                  type="button"
                  class="ru-table-expander"
                  [attr.aria-expanded]="isExpanded(row)"
                  [attr.aria-label]="isExpanded(row) ? 'Hide details' : 'Show details'"
                  (click)="toggleExpanded(row)"
                >
                  <ru-icon [icon]="chevron" />
                </button>
              </td>
            </ng-container>

            <ng-container cdkColumnDef="ru-select" [sticky]="pinnedStart()">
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
              <ng-container [cdkColumnDef]="col.key" [sticky]="col.pin === 'start'" [stickyEnd]="col.pin === 'end'">
                <!-- The column names are known while rows load, so they stay as they are. -->
                <th
                  cdk-header-cell
                  *cdkHeaderCellDef
                  [attr.data-numeric]="col.numeric ? '' : null"
                  [attr.data-pin]="col.pin ?? null"
                  [attr.data-pin-edge]="pinEdge(col)"
                  [attr.aria-sort]="ariaSort(col)"
                  [style.width.px]="widthOf(col)"
                  [style.min-width.px]="widthOf(col)"
                  [style.max-width.px]="widthOf(col)"
                  ruSkeletonSkip
                >
                  @if (col.sortable) {
                    <button type="button" class="ru-table-sort" [attr.data-active]="sort()?.key === col.key ? '' : null" (click)="sortBy(col)">
                      {{ col.label }}<ru-icon [icon]="sortIcon(col)" />
                    </button>
                  } @else {
                    {{ col.label }}
                  }
                  @if (resizable()) {
                    <span
                      class="ru-table-resize"
                      role="separator"
                      tabindex="0"
                      aria-orientation="vertical"
                      [attr.aria-label]="'Resize ' + col.label"
                      [attr.aria-valuenow]="widthOf(col) ?? null"
                      [attr.aria-valuemin]="col.minWidth ?? 64"
                      (pointerdown)="startResize($event, col)"
                      (dblclick)="resetWidth(col)"
                      (keydown)="resizeKey($event, col)"
                    ></span>
                  }
                </th>
                <td
                  cdk-cell
                  *cdkCellDef="let row"
                  [attr.data-numeric]="col.numeric ? '' : null"
                  [attr.data-label]="col.label"
                  [attr.data-pin]="col.pin ?? null"
                  [attr.data-pin-edge]="pinEdge(col)"
                  [attr.data-sized]="widthOf(col) ? '' : null"
                  [style.max-width.px]="widthOf(col)"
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

            <ng-container cdkColumnDef="ru-detail">
              <td cdk-cell *cdkCellDef="let row" [attr.colspan]="shown().length" class="ru-table-detail-cell">
                <div class="ru-table-detail-clip">
                  <div class="ru-table-detail-body" [attr.inert]="isExpanded(row) ? null : ''">
                    @if (wasExpanded(row)) {
                      <ng-container *ngTemplateOutlet="detail()!.template; context: { $implicit: row }" />
                    }
                  </div>
                </div>
              </td>
            </ng-container>

            <tr cdk-header-row *cdkHeaderRowDef="shown(); sticky: true"></tr>
            <tr
              cdk-row
              *cdkRowDef="let row; columns: shown()"
              class="ru-table-row"
              [attr.data-selected]="isSelected(row) ? '' : null"
              [attr.data-expanded]="isExpanded(row) ? '' : null"
            ></tr>
            <tr cdk-row *cdkRowDef="let row; columns: detailColumn; when: hasDetail" class="ru-table-detail" [attr.data-open]="isExpanded(row) ? '' : null"></tr>
            <tr *cdkNoDataRow class="ru-table-empty">
              <td [attr.colspan]="shown().length">
                @if (filter() && data().length) {
                  <ru-empty-state variant="row" [icon]="noMatchIcon" [text]="'Nothing matches \u201C' + filter() + '\u201D'" />
                } @else {
                  <ng-content select="ru-empty-state"><ru-empty-state variant="row" [icon]="emptyIcon" text="No rows yet" /></ng-content>
                }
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
  /** Keys of the columns that are hidden. The column menu edits it. */
  readonly hiddenColumns = model<readonly string[]>([]);
  /** A Columns button in the toolbar opens a menu to show and hide columns. */
  readonly columnMenu = input(false, { transform: booleanAttribute });
  /** A filter field in the toolbar narrows the rows to those that contain its text. */
  readonly filterable = input(false, { transform: booleanAttribute });
  readonly filterPlaceholder = input('Filter');
  /** The filter text. */
  readonly filter = model('');
  /** Column edges in the header can be dragged (or moved with the arrow keys) to resize. */
  readonly resizable = input(false, { transform: booleanAttribute });
  /** Column widths in px by key, after a resize. */
  readonly widths = model<Readonly<Record<string, number>>>({});
  /** The rows that are expanded (needs a `ruRowDetail` template). */
  readonly expanded = model<readonly T[]>([]);

  private readonly cells = contentChildren(RuCell);
  protected readonly detail = contentChild(RuRowDetail);
  private readonly toolbarSlot = contentChild(RuTableToolbar);
  private readonly skeleton = inject(RuAutoSkeleton);

  protected readonly emptyIcon = ruInbox;
  protected readonly noMatchIcon = ruSearchX;
  protected readonly searchIcon = ruSearch;
  protected readonly columnsIcon = ruColumns3;
  protected readonly chevron = ruChevronRight;
  protected readonly detailColumn = ['ru-detail'];
  /** Every row has a detail row once a `ruRowDetail` is given; closed ones fold to nothing. */
  protected readonly hasDetail = () => !!this.detail();

  protected readonly hidden = computed(() => new Set(this.hiddenColumns()));
  protected readonly visibleColumns = computed(() => this.columns().filter((c) => c.hideable === false || !this.hidden().has(c.key)));
  protected readonly hideableColumns = computed(() => this.columns().filter((c) => c.hideable !== false));
  protected readonly shown = computed(() => [
    ...(this.detail() ? ['ru-expand'] : []),
    ...(this.selectable() ? ['ru-select'] : []),
    ...this.visibleColumns().map((c) => c.key),
  ]);
  protected readonly toolbar = computed(() => this.filterable() || this.columnMenu() || !!this.toolbarSlot());
  protected readonly pinned = computed(() => this.columns().some((c) => c.pin));
  /** The leading checkbox and expand columns stay put with the first pinned column. */
  protected readonly pinnedStart = computed(() => this.visibleColumns().some((c) => c.pin === 'start'));
  protected readonly resizing = signal(false);

  /** Loading with no rows yet: the table lays out sample rows (their indexes) for the bones. */
  protected readonly sampling = computed(() => this.skeleton.loading() && this.data().length === 0);

  protected readonly rows = computed(() => {
    if (this.sampling()) return SAMPLES as unknown as readonly T[];
    const rows = this.filtered();
    const sort = this.sort();
    const col = sort && this.columns().find((c) => c.key === sort.key);
    if (!sort || !col) return rows;
    const sign = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => sign * compare(this.raw(col, a), this.raw(col, b)));
  });

  /** The rows that contain the filter text in a visible, filterable column. */
  private readonly filtered = computed(() => {
    const q = this.filter().trim().toLowerCase();
    if (!q) return [...this.data()];
    const cols = this.visibleColumns().filter((c) => c.filterable !== false);
    return this.data().filter((row) => cols.some((c) => this.valueOf(c, row).toLowerCase().includes(q)));
  });

  private readonly selected = computed(() => new Set(this.selection()));
  private readonly open = computed(() => new Set(this.expanded()));
  /** Rows whose detail was ever opened: their content stays rendered so it can fold away. */
  private readonly opened = new Set<T>();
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
      // Row details stay in view while the columns scroll sideways: they take the scroller's width.
      const scroll = this.host.querySelector<HTMLElement>('.ru-table-scroll');
      if (!scroll) return;
      const sizes = new ResizeObserver(() => this.host.style.setProperty('--table-view-w', `${scroll.clientWidth}px`));
      sizes.observe(scroll);
      destroyRef.onDestroy(() => sizes.disconnect());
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
    const rows = [...this.host.querySelectorAll<HTMLElement>('tr.ru-table-row, tr.ru-table-detail[data-open]')];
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

  protected isExpanded(row: T): boolean {
    return this.open().has(row);
  }

  protected wasExpanded(row: T): boolean {
    if (this.open().has(row)) this.opened.add(row);
    return this.opened.has(row);
  }

  protected toggleExpanded(row: T): void {
    this.expanded.update((list) => (list.includes(row) ? list.filter((r) => r !== row) : [...list, row]));
  }

  protected showColumn(key: string, show: boolean): void {
    this.hiddenColumns.update((list) => (show ? list.filter((k) => k !== key) : [...list, key]));
  }

  /** Marks the inner edge of a pinned group, where a shadow shows while the rest scrolls under it. */
  protected pinEdge(col: RuColumn<T>): '' | null {
    if (!col.pin) return null;
    const group = this.visibleColumns().filter((c) => c.pin === col.pin);
    return (col.pin === 'start' ? group[group.length - 1] : group[0]) === col ? '' : null;
  }

  protected widthOf(col: RuColumn<T>): number | null {
    return this.widths()[col.key] ?? col.width ?? null;
  }

  protected startResize(event: PointerEvent, col: RuColumn<T>): void {
    if (event.button !== 0) return;
    event.preventDefault();
    const handle = event.target as HTMLElement;
    const th = handle.closest('th')!;
    const start = th.getBoundingClientRect().width;
    const x0 = event.clientX;
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    handle.setPointerCapture(event.pointerId);
    this.resizing.set(true);
    const move = (e: PointerEvent) => this.setWidth(col, start + (rtl ? x0 - e.clientX : e.clientX - x0));
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      this.resizing.set(false);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }

  protected resizeKey(event: KeyboardEvent, col: RuColumn<T>): void {
    const step = RESIZE_STEP * (event.shiftKey ? 4 : 1);
    const now = this.widthOf(col) ?? (event.target as HTMLElement).closest('th')!.getBoundingClientRect().width;
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) this.setWidth(col, now + step);
    else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) this.setWidth(col, now - step);
    else if (event.key === 'Enter' || event.key === 'Delete') this.resetWidth(col);
    else return;
    event.preventDefault();
  }

  protected resetWidth(col: RuColumn<T>): void {
    this.widths.update((w) => {
      const next = { ...w };
      delete next[col.key];
      return next;
    });
  }

  private setWidth(col: RuColumn<T>, px: number): void {
    const width = Math.round(Math.max(col.minWidth ?? 64, px));
    this.widths.update((w) => ({ ...w, [col.key]: width }));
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
