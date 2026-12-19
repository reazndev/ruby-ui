import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectPaginationState,
  NgpPagination,
  NgpPaginationButton,
  NgpPaginationFirst,
  NgpPaginationLast,
  NgpPaginationNext,
  NgpPaginationPrevious,
} from 'ng-primitives/pagination';

import { cancelAnimations } from '../../foundations/dom';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { type HoverZone, hoverZone } from '../../foundations/interactions/hover-zone';
import { lastModality, trackModality } from '../../foundations/interactions/modality';
import { type RubyMeasure, rubySizes } from '../../foundations/layout/sizes';
import { RUBY_EASE } from '../../foundations/motion/easing';
import { motionBlur } from '../../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyIcon } from '../../icons/icon';
import {
  rubyChevronLeft,
  rubyChevronRight,
  rubyChevronsLeft,
  rubyChevronsRight,
} from '../../icons/icons';
import { injectRubyLabels } from '../../services/labels';

/** A page slot: a page number, or a gap (null) where pages are skipped. */
type Slot = number | null;

/**
 * `size` slots (odd, at least 5) around `page`: the first and last page, the page with its
 * neighbours, and gaps where pages are skipped. Near either end the gap on that side goes away.
 */
function pageWindow(page: number, count: number, size: number): Slot[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (count <= size) {
    return range(1, count);
  }
  const sib = Math.floor((size - 5) / 2);
  if (page <= size - 3) {
    return [...range(1, size - 2), null, count];
  }
  if (page >= count - (size - 4)) {
    return [1, null, ...range(count - (size - 3), count)];
  }
  return [1, null, ...range(page - sib, page + sib), null, count];
}

/**
 * Page numbers with previous and next, on ng-primitives pagination, all in one −1 tray. The current
 * page is a sunken pill that slides between numbers; a hover pill follows the nearest item,
 * arrows included (no dead zones). When the window of pages moves, the numbers glide to their new
 * slots and the pages coming into view slide in from the side they come from.
 *
 *   <ruby-pagination [(page)]="page" [pageCount]="12" />
 */
@Component({
  selector: 'ruby-pagination',
  imports: [
    NgpPaginationButton,
    NgpPaginationFirst,
    NgpPaginationLast,
    NgpPaginationNext,
    NgpPaginationPrevious,
    RubyShape,
    RubyIndicator,
    RubyIcon,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './pagination.scss',
  hostDirectives: [
    {
      directive: NgpPagination,
      inputs: [
        'ngpPaginationPage: page',
        'ngpPaginationPageCount: pageCount',
        'ngpPaginationDisabled: disabled',
      ],
      outputs: ['ngpPaginationPageChange: pageChange'],
    },
  ],
  template: `
    <div
      #pages
      class="ruby-pages"
      rubyShape
    >
      <span
        class="ruby-pages-hover"
        [rubyIndicator]="hot()"
      ></span>
      <span
        class="ruby-pages-thumb"
        rubyShape
        [rubyIndicator]="currentEl()"
      ></span>
      @if (showEdges()) {
        <button
          class="ruby-page ruby-page-step"
          ngpPaginationFirst
          [attr.aria-label]="labels.firstPage"
          ><ruby-icon [icon]="first"
        /></button>
      }
      <button
        class="ruby-page ruby-page-step"
        ngpPaginationPrevious
        [attr.aria-label]="labels.previousPage"
        ><ruby-icon [icon]="prev"
      /></button>
      @for (slot of slots(); track slot ?? 'gap' + $index) {
        @if (slot === null) {
          <span
            class="ruby-page-gap"
            aria-hidden="true"
            >…</span
          >
        } @else if (hrefFor()?.(slot!); as href) {
          <a
            #num
            class="ruby-page"
            [attr.href]="state().disabled() ? null : href"
            [attr.data-page]="slot"
            [attr.data-disabled]="state().disabled() ? '' : null"
            [attr.aria-disabled]="state().disabled() ? 'true' : null"
            [attr.aria-current]="slot === page() ? 'page' : null"
            [attr.aria-label]="labels.page(slot)"
          >
            <span class="ruby-page-num">{{ slot }}</span>
          </a>
        } @else {
          <button
            #num
            class="ruby-page"
            ngpPaginationButton
            [ngpPaginationButtonPage]="slot"
            [attr.data-page]="slot"
            [attr.aria-label]="labels.page(slot)"
          >
            <span class="ruby-page-num">{{ slot }}</span>
          </button>
        }
      }
      <button
        class="ruby-page ruby-page-step"
        ngpPaginationNext
        [attr.aria-label]="labels.nextPage"
        ><ruby-icon [icon]="next"
      /></button>
      @if (showEdges()) {
        <button
          class="ruby-page ruby-page-step"
          ngpPaginationLast
          [attr.aria-label]="labels.lastPage"
          ><ruby-icon [icon]="last"
        /></button>
      }
    </div>
  `,
  host: {
    class: 'ruby-pagination',
    role: 'navigation',
    '[attr.aria-label]': 'label()',
    '[style.--page-digits]': 'digits()',
  },
})
export class RubyPagination {
  protected readonly labels = injectRubyLabels();
  /** Most page slots shown, gaps included. */
  readonly size = input(7);
  readonly edges = input(false, { transform: booleanAttribute });
  readonly hrefFor = input<(page: number) => string | null>();
  protected readonly first = rubyChevronsLeft;
  protected readonly last = rubyChevronsRight;
  readonly label = input(this.labels.pagination);

  protected readonly prev = rubyChevronLeft;
  protected readonly next = rubyChevronRight;
  protected readonly state = injectPaginationState();
  protected readonly page = computed(() => this.state().page());
  protected readonly count = computed(() => Math.max(1, this.state().pageCount()));
  /** Every slot is as wide as the longest page number, so the tray keeps its width from page to page. */
  protected readonly digits = computed(() => String(this.count()).length);
  /** Narrow viewports keep the tray inside 390px even when `size` is large. */
  private readonly fitSize = signal(Infinity);
  protected readonly showEdges = computed(() => this.edges() && this.fitSize() >= 7);
  protected readonly slots = computed(() => {
    const want = Math.max(5, Math.min(this.size(), this.fitSize() - (this.showEdges() ? 2 : 0)));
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
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  /** Each number's slot at the last render, to glide from when the window moves. */
  private readonly slotOf = new WeakMap<HTMLElement, number>();
  private shownPage = 0;

  constructor() {
    trackModality();
    const destroyRef = inject(DestroyRef);
    let zone: HoverZone | null = null;
    afterNextRender(() => {
      zone = hoverZone(this.pages().nativeElement, '.ruby-page', (item) => this.hot.set(item));
      const parent = this.host.parentElement ?? this.host;
      const tray = this.pages().nativeElement;
      // Fits as many page slots as the parent has room for, measured from the rendered slots.
      const checkWidth: RubyMeasure = () => {
        const num = tray.querySelector<HTMLElement>('.ruby-page:not(.ruby-page-step)');
        const step = tray.querySelector<HTMLElement>('.ruby-page-step');
        const avail = parent.clientWidth;
        if (avail === 0 || !num || !step) {
          return;
        }
        const css = getComputedStyle(tray);
        const gap = nonZeroOr(parseFloat(css.columnGap), 0);
        const room =
          avail -
          parseFloat(css.paddingLeft) -
          parseFloat(css.paddingRight) -
          2 * (step.offsetWidth + gap);
        const fit = Math.floor((room + gap) / (num.offsetWidth + gap));
        this.fitSize.set(fit % 2 !== 0 ? fit : fit - 1);
      };
      const resized: RubyMeasure = () => rubySizes.schedule(checkWidth);
      rubySizes.observe(parent, resized);
      rubySizes.observe(tray, resized);
      checkWidth([]);
      destroyRef.onDestroy(() => {
        zone?.destroy();
        rubySizes.unobserve(parent, resized);
        rubySizes.unobserve(tray, resized);
        rubySizes.cancel(checkWidth);
      });
    });
    // Reaching the first or last page disables the arrow under the pointer; it stops being hovered.
    afterRenderEffect(() => {
      this.page();
      if (untracked(this.hot)?.matches('[data-disabled]') === true) {
        zone?.set(null);
      }
    });
    afterRenderEffect(() => {
      this.slots();
      untracked(() => this.glide());
    });
  }

  /**
   * FLIP when the page changes: each number starts where it was drawn (mid-glide included) and
   * glides to its new slot, blurred along the way. Pages coming into view slide in from the side
   * they come from. Only the label moves, so the pills measure the buttons at rest. Keyboard moves
   * and other changes (a resize, a new page count) land at once.
   */
  private glide(): void {
    const page = this.page();
    const dir = Math.sign(page - this.shownPage);
    const animate =
      this.shownPage > 0 && dir !== 0 && !this.motion.instant() && lastModality() === 'pointer';
    this.shownPage = page;
    const duration = this.motion.ms(RUBY_DURATION.move);
    for (const { nativeElement: button } of this.nums()) {
      const label = button.firstElementChild;
      if (!(label instanceof HTMLElement)) {
        continue;
      }
      const was = this.slotOf.get(button);
      const now = button.offsetLeft;
      this.slotOf.set(button, now);
      const drawn = was === undefined ? 0 : new DOMMatrix(getComputedStyle(label).transform).m41;
      cancelAnimations(label);
      if (!animate) {
        continue;
      }
      if (was === undefined) {
        const from =
          dir *
          (button.offsetWidth +
            nonZeroOr(parseFloat(getComputedStyle(button.parentElement!).columnGap), 0));
        label.animate(
          [
            { transform: `translateX(${from}px)`, opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration, easing: RUBY_EASE.io },
        );
      } else {
        const from = was + drawn - now;
        if (Math.abs(from) < 1) {
          continue;
        }
        label.animate([{ transform: `translateX(${from}px)` }, { transform: 'none' }], {
          duration,
          easing: RUBY_EASE.io,
        });
      }
      motionBlur(label, duration, 1.2, 'x');
    }
  }
}
