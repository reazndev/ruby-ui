import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { RuDotText } from '../dot-matrix/dot-text';
import { DOT_FONT_5X7, dotTextWidth } from '../dot-matrix/dot-font';

/** The dot matrix draws a gap of about a third of a dot between dots. */
const GAP_SHARE = 4 / 3;

/**
 * A display headline in the dot font that fills its container's width. Its dots travel in from
 * blank the first time it scrolls into view, then travel between `words` every `interval` ms
 * while it stays in view. Screen readers read `label`.
 *
 *   <h1 ruHeroTitle><ru-dot-headline [words]="['RUBY', 'UI']" label="Ruby UI" /></h1>
 */
@Component({
  selector: 'ru-dot-headline',
  imports: [RuDotText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ru-dot-headline', role: 'img', '[attr.aria-label]': 'label()' },
  template: `
    <ru-dot-text aria-hidden="true" [text]="word()" [cells]="cells()" align="center" transition="travel" [dot]="dot()" [color]="color()" />
  `,
  styles: `
    :host { display: flex; justify-content: center; width: 100%; min-width: 0; }
  `,
})
export class RuDotHeadline {
  readonly words = input.required<readonly string[]>();
  readonly label = input.required<string>();
  /** Reading time per word in ms; not scaled by the motion speed. */
  readonly interval = input(2800, { transform: numberAttribute });
  /** Largest dot in px, reached on wide containers. */
  readonly maxDot = input(14, { transform: numberAttribute });
  /** Palette index of the lit dots (`--dot-c0..3`). */
  readonly color = input(0, { transform: numberAttribute });

  private readonly index = signal(-1);
  private readonly width = signal(0);

  protected readonly cells = computed(() => Math.max(1, ...this.words().map((w) => w.length)));
  protected readonly word = computed(() => (this.index() < 0 ? '' : (this.words()[this.index() % this.words().length] ?? '')));
  protected readonly dot = computed(() => {
    const cols = dotTextWidth(this.cells(), DOT_FONT_5X7);
    return Math.max(3, Math.min(this.maxDot(), Math.floor(this.width() / (cols * GAP_SHARE))));
  });

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let timer: ReturnType<typeof setInterval> | undefined;
      const resize = new ResizeObserver(([entry]) => this.width.set(entry.contentRect.width));
      const view = new IntersectionObserver(([entry]) => {
        clearInterval(timer);
        if (!entry.isIntersecting) return;
        this.index.update((i) => Math.max(0, i));
        if (this.words().length > 1) timer = setInterval(() => this.index.update((i) => i + 1), this.interval());
      });
      resize.observe(host);
      view.observe(host);
      destroyRef.onDestroy(() => {
        clearInterval(timer);
        resize.disconnect();
        view.disconnect();
      });
    });
  }
}
