import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  NgpPagination,
  NgpPaginationButton,
  NgpPaginationNext,
  NgpPaginationPrevious,
  injectPaginationState,
} from 'ng-primitives/pagination';
import { RuShape } from '../../foundations/shape/shape';
import { RuIndicator } from '../../foundations/indicator/indicator';
import { RuInteractive } from '../../foundations/interactions/interactive';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RuIcon } from '../../icons/icon';
import { ruChevronLeft, ruChevronRight } from '../../icons/icons';
import { RuSlidingNumber } from '../../effects/sliding-number';

/**
 * - `tray`: page numbers in a −2 tray; the current page is a raised thumb that slides.
 * - `ghost`: no tray; a −1 thumb slides and the numbers roll when the window of pages shifts.
 * - `compact`: previous, "3 / 12" with a rolling number, next, and a groove that fills to the page.
 */
export type RuPaginationVariant = 'tray' | 'ghost' | 'compact';

/** A page slot: a page number, or a gap (null) where pages are skipped. */
type Slot = number | null;

/**
 * `size` slots (odd, at least 5) around `page`: the first and last page, the page with its
 * neighbours, and gaps where pages are skipped. Near either end the gap on that side goes away.
 */
function pageWindow(page: number, count: number, size: number): Slot[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (count <= size) return range(1, count);
  const sib = Math.floor((size - 5) / 2);
  if (page <= size - 3) return [...range(1, size - 2), null, count];
  if (page >= count - (size - 4)) return [1, null, ...range(count - (size - 3), count)];
  return [1, null, ...range(page - sib, page + sib), null, count];
}

/**
 * Page numbers with previous and next, on ng-primitives pagination. The current page is a thumb
 * that slides between numbers (no dead zones between them either).
 *
 *   <ru-pagination [(page)]="page" [pageCount]="12" />
 */
@Component({
  selector: 'ru-pagination',
  imports: [NgpPaginationButton, NgpPaginationNext, NgpPaginationPrevious, RuShape, RuIndicator, RuInteractive, RuIcon, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './pagination.scss',
  hostDirectives: [
    {
      directive: NgpPagination,
      inputs: ['ngpPaginationPage: page', 'ngpPaginationPageCount: pageCount', 'ngpPaginationDisabled: disabled'],
      outputs: ['ngpPaginationPageChange: pageChange'],
    },
  ],
  template: `
    <button class="ru-page-step" ngpPaginationPrevious ruShape ruInteractive aria-label="Previous page">
      <ru-icon [icon]="prev" />
    </button>
    @if (variant() === 'compact') {
      <div class="ru-page-count" aria-live="polite">
        <span class="ru-page-now"><ru-sliding-number [value]="page()" /></span>
        <span class="ru-page-of">/ {{ count() }}</span>
        <span class="ru-page-groove" aria-hidden="true"><i [style.--p]="page() / count()"></i></span>
      </div>
    } @else {
      <div #pages class="ru-pages" ruShape>
        <span class="ru-pages-hover" [ruIndicator]="hot()"></span>
        <span class="ru-pages-thumb" ruShape [ruIndicator]="currentEl()"></span>
        @for (slot of slots(); track $index) {
          @if (slot === null) {
            <span class="ru-page-gap" aria-hidden="true">…</span>
          } @else {
            <button #num class="ru-page" ngpPaginationButton [ngpPaginationButtonPage]="slot" [attr.data-page]="slot" [attr.aria-label]="'Page ' + slot">
              @if (variant() === 'ghost') {
                <ru-sliding-number [value]="slot" />
              } @else {
                {{ slot }}
              }
            </button>
          }
        }
      </div>
    }
    <button class="ru-page-step" ngpPaginationNext ruShape ruInteractive aria-label="Next page">
      <ru-icon [icon]="next" />
    </button>
  `,
  host: { class: 'ru-pagination', '[attr.data-variant]': 'variant()', role: 'navigation', '[attr.aria-label]': 'label()' },
})
export class RuPagination {
  readonly variant = input<RuPaginationVariant>('tray');
  /** Most page slots shown, gaps included. */
  readonly size = input(7);
  readonly label = input('Pagination');

  protected readonly prev = ruChevronLeft;
  protected readonly next = ruChevronRight;
  private readonly state = injectPaginationState();
  protected readonly page = computed(() => this.state().page());
  protected readonly count = computed(() => Math.max(1, this.state().pageCount()));
  protected readonly slots = computed(() => pageWindow(this.page(), this.count(), Math.max(5, this.size())));
  private readonly nums = viewChildren<ElementRef<HTMLElement>>('num');
  protected readonly currentEl = computed(
    () => this.nums().find((n) => n.nativeElement.dataset['page'] === String(this.page()))?.nativeElement ?? null,
  );
  protected readonly hot = signal<HTMLElement | null>(null);
  private readonly pages = viewChild<ElementRef<HTMLElement>>('pages');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.pages()?.nativeElement;
      if (!el) return;
      const zone = hoverZone(el, '.ru-page', (item) => this.hot.set(item));
      destroyRef.onDestroy(() => zone.destroy());
    });
  }
}
