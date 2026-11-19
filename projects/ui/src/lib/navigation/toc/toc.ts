import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChildren,
} from '@angular/core';
import { RuMotion } from '../../foundations/motion/motion';
import { RuShape } from '../../foundations/shape/shape';
import { RuIndicator } from '../../foundations/indicator/indicator';

export interface RuTocItem {
  /** The id of the heading in the page. */
  readonly id: string;
  readonly label: string;
  /** 1 for sections, 2 for subsections. */
  readonly level?: 1 | 2;
}

/**
 * - `rail`: a −2 rail beside the list; a ruby thumb slides along it to the section you read.
 * - `pill`: a raised pill slides behind the current link.
 */
export type RuTocVariant = 'rail' | 'pill';

/**
 * In-page section links that follow the scroll: the section whose heading last passed the top
 * third of the scroller is current. Clicking a link scrolls to its heading.
 *
 *   <ru-toc [items]="sections" [scrollRoot]="article" />
 */
@Component({
  selector: 'ru-toc',
  imports: [RuShape, RuIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './toc.scss',
  template: `
    <nav class="ru-toc-list" [attr.aria-label]="label()">
      <span class="ru-toc-thumb" ruShape [ruIndicator]="currentEl()"></span>
      @for (item of items(); track item.id) {
        <a
          #link
          class="ru-toc-link"
          [href]="'#' + item.id"
          [attr.data-level]="item.level ?? 1"
          [attr.aria-current]="current() === item.id ? 'location' : null"
          (click)="go($event, item.id)"
          >{{ item.label }}</a
        >
      }
    </nav>
  `,
  host: { class: 'ru-toc', '[attr.data-variant]': 'variant()' },
})
export class RuToc {
  readonly items = input.required<readonly RuTocItem[]>();
  /** The element that scrolls; the window when empty. */
  readonly scrollRoot = input<HTMLElement | null>(null);
  readonly variant = input<RuTocVariant>('rail');
  readonly label = input('On this page');

  protected readonly current = signal<string | null>(null);
  private readonly links = viewChildren<ElementRef<HTMLElement>>('link');
  protected readonly currentEl = computed(() => {
    const i = this.items().findIndex((item) => item.id === this.current());
    return this.links()[i]?.nativeElement ?? null;
  });
  private readonly motion = inject(RuMotion);
  private readonly doc = inject(ElementRef).nativeElement.ownerDocument as Document;

  constructor() {
    effect((onCleanup) => {
      const root = this.scrollRoot();
      const items = this.items();
      const win = this.doc.defaultView;
      if (!win) return;
      const target: HTMLElement | Window = root ?? win;
      const update = () => {
        const top = root ? root.getBoundingClientRect().top : 0;
        const height = root ? root.clientHeight : win.innerHeight;
        const atEnd = root ? root.scrollTop + root.clientHeight >= root.scrollHeight - 2 : win.scrollY + win.innerHeight >= this.doc.documentElement.scrollHeight - 2;
        const line = top + height / 3;
        const passed = items.filter((item) => (this.doc.getElementById(item.id)?.getBoundingClientRect().top ?? Infinity) <= line);
        this.current.set((atEnd ? items.at(-1) : (passed.at(-1) ?? items[0]))?.id ?? null);
      };
      update();
      target.addEventListener('scroll', update, { passive: true });
      onCleanup(() => target.removeEventListener('scroll', update));
    });
  }

  protected go(event: Event, id: string): void {
    const heading = this.doc.getElementById(id);
    if (!heading) return;
    event.preventDefault();
    heading.scrollIntoView({ behavior: this.motion.instant() ? 'auto' : 'smooth', block: 'start' });
  }
}
