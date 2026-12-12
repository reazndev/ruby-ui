import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  untracked,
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
import { RubyShape } from '../../foundations/shape/shape';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { HoverZone, hoverZone } from '../../foundations/interactions/hover-zone';
import { RubyIcon } from '../../icons/icon';
import { rubyChevronLeft, rubyChevronRight } from '../../icons/icons';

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
 * Page numbers with previous and next, on ng-primitives pagination, all in one −1 tray. The current
 * page is a sunken pill that slides between numbers; a hover pill follows the nearest item,
 * arrows included (no dead zones).
 *
 *   <ruby-pagination [(page)]="page" [pageCount]="12" />
 */
@Component({
  selector: 'ruby-pagination',
  imports: [NgpPaginationButton, NgpPaginationNext, NgpPaginationPrevious, RubyShape, RubyIndicator, RubyIcon],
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
    <div #pages class="ruby-pages" rubyShape>
      <span class="ruby-pages-hover" [rubyIndicator]="hot()"></span>
      <span class="ruby-pages-thumb" rubyShape [rubyIndicator]="currentEl()"></span>
      <button class="ruby-page ruby-page-step" ngpPaginationPrevious aria-label="Previous page"><ruby-icon [icon]="prev" /></button>
      @for (slot of slots(); track $index) {
        @if (slot === null) {
          <span class="ruby-page-gap" aria-hidden="true">…</span>
        } @else {
          <button #num class="ruby-page" ngpPaginationButton [ngpPaginationButtonPage]="slot" [attr.data-page]="slot" [attr.aria-label]="'Page ' + slot">{{ slot }}</button>
        }
      }
      <button class="ruby-page ruby-page-step" ngpPaginationNext aria-label="Next page"><ruby-icon [icon]="next" /></button>
    </div>
  `,
  host: { class: 'ruby-pagination', role: 'navigation', '[attr.aria-label]': 'label()', '[style.--page-digits]': 'digits()' },
})
export class RubyPagination {
  /** Most page slots shown, gaps included. */
  readonly size = input(7);
  readonly label = input('Pagination');

  protected readonly prev = rubyChevronLeft;
  protected readonly next = rubyChevronRight;
  private readonly state = injectPaginationState();
  protected readonly page = computed(() => this.state().page());
  protected readonly count = computed(() => Math.max(1, this.state().pageCount()));
  /** Every slot is as wide as the longest page number, so the tray keeps its width from page to page. */
  protected readonly digits = computed(() => String(this.count()).length);
  /** Narrow viewports keep the tray inside 390px even when `size` is large. */
  private readonly fitSize = signal(Infinity);
  protected readonly slots = computed(() => {
    const want = Math.max(5, Math.min(this.size(), this.fitSize()));
    return pageWindow(this.page(), this.count(), want);
  });
  private readonly nums = viewChildren<ElementRef<HTMLElement>>('num');
  protected readonly currentEl = computed(() => {
    const pages = this.slots().filter((s): s is number => s !== null);
    const i = pages.indexOf(this.page());
    return this.nums()[i]?.nativeElement ?? null;
  });
  protected readonly hot = signal<HTMLElement | null>(null);
  private readonly pages = viewChild.required<ElementRef<HTMLElement>>('pages');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    const destroyRef = inject(DestroyRef);
    let zone: HoverZone | null = null;
    afterNextRender(() => {
      zone = hoverZone(this.pages().nativeElement, '.ruby-page', (item) => this.hot.set(item));
      const parent = this.host.parentElement ?? this.host;
      const tray = this.pages().nativeElement;
      // Fits as many page slots as the parent has room for, measured from the rendered slots.
      const checkWidth = () => {
        const num = tray.querySelector<HTMLElement>('.ruby-page:not(.ruby-page-step)');
        const step = tray.querySelector<HTMLElement>('.ruby-page-step');
        const avail = parent.clientWidth;
        if (!avail || !num || !step) return;
        const css = getComputedStyle(tray);
        const gap = parseFloat(css.columnGap) || 0;
        const room = avail - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) - 2 * (step.offsetWidth + gap);
        const fit = Math.floor((room + gap) / (num.offsetWidth + gap));
        this.fitSize.set(fit % 2 ? fit : fit - 1);
      };
      const resize = new ResizeObserver(() => requestAnimationFrame(checkWidth));
      resize.observe(parent);
      resize.observe(tray);
      checkWidth();
      destroyRef.onDestroy(() => {
        zone?.destroy();
        resize.disconnect();
      });
    });
    // Reaching the first or last page disables the arrow under the pointer; it stops being hovered.
    afterRenderEffect(() => {
      this.page();
      if (untracked(this.hot)?.matches('[data-disabled]')) zone?.set(null);
    });
  }
}
