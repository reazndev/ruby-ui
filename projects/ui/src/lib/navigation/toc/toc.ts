import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  TemplateRef,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';

import { RubyTocRail } from './toc-rail';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { injectLabelOr } from '../../services/labels';
import { RubyScrollRoot } from '../../services/scroll-root';

export interface RubyTocItem {
  /** The id of the heading in the page. */
  readonly id: string;
  readonly label: string;
  /** 1 for sections, 2 for subsections. */
  readonly level?: 1 | 2;
}

/** What a `rubyTocLink` template gets for one link. */
export interface RubyTocLinkContext {
  readonly $implicit: RubyTocItem;
  /** True for the section the reader is in. */
  readonly current: boolean;
}

/** Custom content inside every link; the link itself, its `href` and its click stay the same. */
@Directive({ selector: 'ng-template[rubyTocLink]' })
export class RubyTocLinkTemplate {
  static ngTemplateContextGuard(
    _dir: RubyTocLinkTemplate,
    _context: unknown,
  ): _context is RubyTocLinkContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyTocLinkContext>>(TemplateRef);
}

/** `thumb`: a ruby thumb slides to the current link. `progress`: the rail fills down to it. */
export type RubyTocLook = 'thumb' | 'progress';

/**
 * In-page section links that follow the scroll: the section whose heading last passed the top
 * third of the scroller is current, and a ruby thumb slides to it along a −1 rail. With
 * `look="progress"` the rail fills from the top down to the current link instead, jogging in around
 * subsections, and the links already read light up. Clicking a link moves the mark straight to it
 * and scrolls to its heading. An `ng-template rubyTocLink` replaces the label inside each link.
 *
 *   <ruby-toc [items]="sections" [scrollRoot]="article" />
 */
@Component({
  selector: 'ruby-toc',
  imports: [NgTemplateOutlet, RubyIndicator, RubyTocRail],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './toc.scss',
  template: `
    <nav
      #list
      class="ruby-toc-list"
      [attr.aria-label]="label()"
    >
      @if (look() === 'progress') {
        <svg
          [rubyTocRail]="railLinks()"
          [current]="currentIndex()"
          width="18"
        >
          <path class="ruby-toc-groove" />
          <path class="ruby-toc-track" />
          <path class="ruby-toc-fill" />
          <circle
            class="ruby-toc-dot"
            r="3"
          />
        </svg>
      } @else {
        <span
          class="ruby-toc-thumb"
          [rubyIndicator]="currentEl()"
        ></span>
      }
      @for (item of items(); track item.id; let i = $index) {
        <a
          #link
          class="ruby-toc-link"
          [href]="'#' + item.id"
          [attr.data-level]="item.level ?? 1"
          [attr.data-read]="i <= currentIndex() ? '' : null"
          [attr.aria-current]="current() === item.id ? 'location' : null"
          [attr.aria-label]="custom() ? item.label : null"
          (click)="go($event, item.id)"
          ><span class="ruby-toc-label">
            @if (custom(); as t) {
              <ng-container
                [ngTemplateOutlet]="t.template"
                [ngTemplateOutletContext]="{ $implicit: item, current: current() === item.id }"
              />
            } @else {
              {{ item.label }}
            }
          </span></a
        >
      }
    </nav>
  `,
  host: { class: 'ruby-toc', '[attr.data-look]': 'look()' },
})
export class RubyToc {
  readonly items = input.required<readonly RubyTocItem[]>();
  /** The element that scrolls. Empty: the sidebar's main panel while it scrolls around the table, otherwise the window. */
  readonly scrollRoot = input<HTMLElement | null>(null);
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'toc');
  readonly look = input<RubyTocLook>('thumb');
  protected readonly custom = contentChild(RubyTocLinkTemplate);

  protected readonly current = signal<string | null>(null);
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly links = viewChildren<ElementRef<HTMLElement>>('link');
  protected readonly currentIndex = computed(() =>
    this.items().findIndex((item) => item.id === this.current()),
  );
  protected readonly currentEl = computed(
    () => this.links()[this.currentIndex()]?.nativeElement ?? null,
  );
  protected readonly railLinks = computed(() =>
    this.links().map((link, i) => ({ el: link.nativeElement, level: this.items()[i]?.level ?? 1 })),
  );
  private readonly motion = inject(RubyMotion);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = this.host.ownerDocument;
  private readonly panel = inject(RubyScrollRoot).panel;
  private readonly root = computed(() => {
    const panel = this.panel();
    return this.scrollRoot() ?? (panel?.contains(this.host) === true ? panel : null);
  });
  /** Set while a clicked link holds the thumb; ends the hold. */
  private release?: () => void;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(this.list().nativeElement, '.ruby-toc-link');
      destroyRef.onDestroy(() => zone.destroy());
    });
    destroyRef.onDestroy(() => this.release?.());
    // The server has no layout to read the current section from.
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    effect((onCleanup) => {
      const root = this.root();
      const items = this.items();
      const win = this.doc.defaultView;
      if (!win || !browser) {
        return;
      }
      const target: HTMLElement | Window = root ?? win;
      const update = () => {
        if (this.release) {
          return;
        }
        const top = root ? root.getBoundingClientRect().top : 0;
        const height = root ? root.clientHeight : win.innerHeight;
        const scrollable = root
          ? root.scrollHeight > root.clientHeight + 2
          : this.doc.documentElement.scrollHeight > win.innerHeight + 2;
        const atEnd =
          scrollable &&
          (root
            ? root.scrollTop + root.clientHeight >= root.scrollHeight - 2
            : win.scrollY + win.innerHeight >= this.doc.documentElement.scrollHeight - 2);
        const line = top + height / 3;
        const passed = items.filter(
          (item) =>
            (this.doc.getElementById(item.id)?.getBoundingClientRect().top ?? Infinity) <= line,
        );
        this.current.set((atEnd ? items.at(-1) : (passed.at(-1) ?? items[0]))?.id ?? null);
      };
      update();
      target.addEventListener('scroll', update, { passive: true });
      onCleanup(() => target.removeEventListener('scroll', update));
    });
  }

  protected go(event: Event, id: string): void {
    const heading = this.doc.getElementById(id);
    if (!heading) {
      return;
    }
    event.preventDefault();
    this.current.set(id);
    // An instant jump passes no sections on the way, so it needs no hold.
    const instant = this.motion.instant();
    if (!instant) {
      this.hold();
    }
    const behavior = instant ? 'instant' : 'smooth';
    const root = this.root();
    if (!root) {
      heading.scrollIntoView({ behavior, block: 'start' });
      return;
    }
    const top =
      heading.getBoundingClientRect().top - root.getBoundingClientRect().top - root.clientTop;
    const padding = nonZeroOr(parseFloat(getComputedStyle(root).scrollPaddingTop), 0);
    const margin = nonZeroOr(parseFloat(getComputedStyle(heading).scrollMarginTop), 0);
    root.scrollTo({ top: root.scrollTop + top - padding - margin, behavior });
  }

  /**
   * Keeps the clicked section current until the scroll it started ends, so the thumb goes straight
   * to it instead of stepping through every section on the way. Scrolling by hand lets go at once.
   */
  private hold(): void {
    this.release?.();
    const target: HTMLElement | Window | null = this.root() ?? this.doc.defaultView;
    if (!target) {
      return;
    }
    const events = ['scrollend', 'wheel', 'touchstart', 'keydown'];
    const release = () => {
      clearTimeout(timer);
      events.forEach((type) => target.removeEventListener(type, release));
      this.release = undefined;
    };
    // Browsers without scrollend, and clicks that scroll nowhere, let go after a while.
    const timer = setTimeout(release, 1500);
    events.forEach((type) => target.addEventListener(type, release, { passive: true }));
    this.release = release;
  }
}
