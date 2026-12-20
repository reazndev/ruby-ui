import { NgTemplateOutlet } from '@angular/common';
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
import { RouterLink, type UrlTree } from '@angular/router';
import { NgpButton } from 'ng-primitives/button';
import {
  injectPaginationState,
  NgpPagination,
  NgpPaginationButton,
  NgpPaginationFirst,
  NgpPaginationLast,
  NgpPaginationNext,
  NgpPaginationPrevious,
} from 'ng-primitives/pagination';

import { injectRubyDefaults } from '../../foundations/config/defaults';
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
import { injectLabelOr, injectRubyLabels } from '../../services/labels';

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
 * Slots for a list of unknown length: pages 1 to `page`, the next page when there is one, and a
 * gap after it because more pages may follow. Matches `pageWindow` when there is no next page.
 */
function openWindow(page: number, hasNext: boolean, size: number): Slot[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const last = hasNext ? page + 1 : page;
  const room = hasNext ? size - 1 : size;
  const tail: Slot[] = hasNext ? [null] : [];
  if (last <= room) {
    return [...range(1, last), ...tail];
  }
  return [1, null, ...range(last - (room - 3), last), ...tail];
}

/** Where a page link goes inside the app: router commands, a URL tree or a URL. */
export type RubyPageLink = readonly unknown[] | UrlTree | string;

/** A click that opens a link in place, not in a new tab or window. */
const plainClick = (e: MouseEvent) =>
  e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;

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
    NgTemplateOutlet,
    NgpButton,
    NgpPaginationButton,
    NgpPaginationFirst,
    NgpPaginationLast,
    NgpPaginationNext,
    NgpPaginationPrevious,
    RubyShape,
    RubyIndicator,
    RubyIcon,
    RouterLink,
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
      @if (ownSteps()) {
        @if (showEdges()) {
          <ng-container
            *ngTemplateOutlet="
              step;
              context: { $implicit: 1, off: noPrevious(), icon: first, label: labels.firstPage }
            "
          />
        }
        <ng-container
          *ngTemplateOutlet="
            step;
            context: {
              $implicit: page() - 1,
              off: noPrevious(),
              icon: prev,
              label: labels.previousPage,
            }
          "
        />
      } @else {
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
      }
      @for (slot of slots(); track slot ?? 'gap' + $index) {
        @if (slot === null) {
          <span
            class="ruby-page-gap"
            aria-hidden="true"
            >…</span
          >
        } @else if (linkFor()?.(slot!); as link) {
          <a
            #num
            class="ruby-page"
            [routerLink]="state().disabled() ? null : link"
            [attr.data-page]="slot"
            [attr.data-disabled]="state().disabled() ? '' : null"
            [attr.aria-disabled]="state().disabled() ? 'true' : null"
            [attr.aria-current]="slot === page() ? 'page' : null"
            [attr.aria-label]="pageName(slot)"
            (click)="follow($event, slot)"
          >
            <span class="ruby-page-num">{{ pageText(slot) }}</span>
          </a>
        } @else if (hrefFor()?.(slot!); as href) {
          <a
            #num
            class="ruby-page"
            [attr.href]="state().disabled() ? null : href"
            [attr.data-page]="slot"
            [attr.data-disabled]="state().disabled() ? '' : null"
            [attr.aria-disabled]="state().disabled() ? 'true' : null"
            [attr.aria-current]="slot === page() ? 'page' : null"
            [attr.aria-label]="pageName(slot)"
          >
            <span class="ruby-page-num">{{ pageText(slot) }}</span>
          </a>
        } @else if (open()) {
          <button
            #num
            type="button"
            class="ruby-page"
            ngpButton
            [disabled]="state().disabled()"
            [attr.data-page]="slot"
            [attr.aria-current]="slot === page() ? 'page' : null"
            [attr.aria-label]="pageName(slot)"
            (click)="go(slot)"
          >
            <span class="ruby-page-num">{{ pageText(slot) }}</span>
          </button>
        } @else {
          <button
            #num
            class="ruby-page"
            ngpPaginationButton
            [ngpPaginationButtonPage]="slot"
            [attr.data-page]="slot"
            [attr.aria-label]="pageName(slot)"
          >
            <span class="ruby-page-num">{{ pageText(slot) }}</span>
          </button>
        }
      }
      @if (ownSteps()) {
        <ng-container
          *ngTemplateOutlet="
            step;
            context: { $implicit: page() + 1, off: noNext(), icon: next, label: labels.nextPage }
          "
        />
        @if (showEdges() && !open()) {
          <ng-container
            *ngTemplateOutlet="
              step;
              context: {
                $implicit: count(),
                off: state().disabled() || page() >= count(),
                icon: last,
                label: labels.lastPage,
              }
            "
          />
        }
      } @else {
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
      }
    </div>
    <!-- A step arrow as a router link, a native link or a button. Off, it is a disabled button. -->
    <ng-template
      #step
      let-to
      let-off="off"
      let-icon="icon"
      let-label="label"
    >
      @if (!off && linkFor()?.(to); as link) {
        <a
          class="ruby-page ruby-page-step"
          [routerLink]="link"
          [attr.aria-label]="label"
          (click)="follow($event, to)"
          ><ruby-icon [icon]="icon"
        /></a>
      } @else if (!off && hrefFor()?.(to); as href) {
        <a
          class="ruby-page ruby-page-step"
          [attr.href]="href"
          [attr.aria-label]="label"
          ><ruby-icon [icon]="icon"
        /></a>
      } @else {
        <button
          type="button"
          class="ruby-page ruby-page-step"
          ngpButton
          [disabled]="off"
          [attr.aria-label]="label"
          (click)="go(to)"
          ><ruby-icon [icon]="icon"
        /></button>
      }
    </ng-template>
  `,
  host: {
    class: 'ruby-pagination',
    role: 'navigation',
    '[attr.aria-label]': 'label()',
    '[style.--page-digits]': 'digits()',
    '[attr.data-labels]': 'pageLabel() ? "" : null',
  },
})
export class RubyPagination {
  protected readonly labels = injectRubyLabels();
  private readonly defaults = injectRubyDefaults('pagination');
  /** Most page slots shown, gaps included. */
  readonly size = input(this.defaults.size ?? 7);
  readonly edges = input(this.defaults.edges ?? false, { transform: booleanAttribute });
  /** A native URL per page; numbers and arrows become links. Return null to keep a button. */
  readonly hrefFor = input<(page: number) => string | null>();
  /** A router link per page, like `routerLink`; numbers and arrows become links. Null keeps a button. */
  readonly linkFor = input<(page: number) => RubyPageLink | null>();
  /** Whether a previous page exists, for cursor paging. Unset, any page after the first has one. */
  readonly hasPrevious = input<boolean>();
  /**
   * Whether a next page exists. Set it when the total is unknown: `pageCount` is then ignored and
   * the numbers run up to the next page, followed by a gap.
   */
  readonly hasNext = input<boolean>();
  /** The text of each page number; it also becomes the number's accessible name. */
  readonly pageLabel = input<(page: number) => string>();
  protected readonly first = rubyChevronsLeft;
  protected readonly last = rubyChevronsRight;
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'pagination');

  protected readonly prev = rubyChevronLeft;
  protected readonly next = rubyChevronRight;
  protected readonly state = injectPaginationState();
  protected readonly page = computed(() => this.state().page());
  /** True when the total is unknown and `hasNext` decides whether more pages follow. */
  protected readonly open = computed(() => this.hasNext() !== undefined);
  protected readonly count = computed(() =>
    this.open()
      ? this.page() + (this.hasNext() === true ? 1 : 0)
      : Math.max(1, this.state().pageCount()),
  );
  /** ng-primitives arrows know only a fixed page count and buttons; links and cursors need our own. */
  protected readonly ownSteps = computed(
    () =>
      this.open() ||
      this.hasPrevious() !== undefined ||
      this.linkFor() !== undefined ||
      this.hrefFor() !== undefined,
  );
  protected readonly noPrevious = computed(
    () => this.state().disabled() || !(this.hasPrevious() ?? this.page() > 1),
  );
  protected readonly noNext = computed(
    () => this.state().disabled() || !(this.hasNext() ?? this.page() < this.count()),
  );
  /** Narrow viewports keep the tray inside 390px even when `size` is large. */
  private readonly fitSize = signal(Infinity);
  protected readonly showEdges = computed(() => this.edges() && this.fitSize() >= 7);
  protected readonly slots = computed(() => {
    const want = Math.max(5, Math.min(this.size(), this.fitSize() - (this.showEdges() ? 2 : 0)));
    return this.open()
      ? openWindow(this.page(), this.hasNext() === true, want)
      : pageWindow(this.page(), this.count(), want);
  });
  /** Every slot is as wide as the longest page label, so the tray keeps its width from page to page. */
  protected readonly digits = computed(() => {
    const label = this.pageLabel();
    const longest = String(this.count()).length;
    return label
      ? Math.max(longest, ...this.slots().map((s) => (s === null ? 0 : label(s).length)))
      : longest;
  });
  private readonly nums = viewChildren<ElementRef<HTMLElement>>('num');
  protected readonly currentEl = computed(() => {
    const page = String(this.page());
    return (
      this.nums().find((n) => n.nativeElement.getAttribute('data-page') === page)?.nativeElement ??
      null
    );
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

  protected pageText(page: number): string {
    return this.pageLabel()?.(page) ?? String(page);
  }

  /** A custom label is the visible text, so it is the name too; the default reads "Page N". */
  protected pageName(page: number): string | null {
    return this.pageLabel() ? null : this.labels.page(page);
  }

  /** Goes to a page without the primitive's `pageCount` bounds, which an unknown total lacks. */
  protected go(page: number): void {
    if (!this.state().disabled() && page >= 1) {
      this.state().setPage(page);
    }
  }

  /** A router link moves the current page at once, unless it opens in a new tab. */
  protected follow(event: MouseEvent, page: number): void {
    if (plainClick(event)) {
      this.go(page);
    }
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
