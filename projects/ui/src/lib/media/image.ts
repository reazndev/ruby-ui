import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { RuAspectFrame } from '../layout/aspect-frame';

/**
 * How the photo replaces its placeholder:
 * - `blur`: a tiny version (`placeholder`) blurred and scaled up; the photo sharpens in over it.
 * - `dots`: the tiny version as a grid of LED dots that dissolves into the photo.
 * - `rise`: an empty −1 field with a light sweep; the photo fades in and settles from 104%.
 */
export type RuImageReveal = 'blur' | 'dots' | 'rise';

/**
 * An image at a fixed ratio with G2 corners (it sits in `ru-aspect-frame`) and a placeholder while
 * it loads. Extra content (a caption, a badge) is laid over the photo.
 *
 *   <ru-image src="cover.jpg" placeholder="cover-lqip.jpg" alt="Dunes" ratio="7/5" />
 *   <ru-image src="cover.jpg" alt="" reveal="rise" ratio="1" />
 */
@Component({
  selector: 'ru-image',
  imports: [RuAspectFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-image',
    '[attr.data-reveal]': 'reveal()',
    '[attr.data-loaded]': 'loaded() ? "" : null',
  },
  template: `
    <ru-aspect-frame [ratio]="ratio()">
      @if (placeholder() && reveal() !== 'rise') {
        <img class="ru-image-lqip" [src]="placeholder()" alt="" aria-hidden="true" />
      }
      @if (reveal() === 'dots') {
        <span class="ru-image-dots" aria-hidden="true"></span>
      }
      @if (src()) {
        <img
          #photo
          class="ru-image-photo"
          [src]="src()"
          [alt]="alt()"
          [attr.loading]="lazy() ? 'lazy' : null"
          decoding="async"
          draggable="false"
          (load)="loaded.set(true)"
        />
      }
      <ng-content />
    </ru-aspect-frame>
  `,
  styleUrl: './image.scss',
})
export class RuImage {
  readonly src = input<string>('');
  readonly alt = input.required<string>();
  /** CSS aspect ratio, e.g. `7/5`, `16/9`, `1`. */
  readonly ratio = input<string | number>('7/5');
  /** A tiny version of the photo (about 20px wide) shown while it loads. */
  readonly placeholder = input<string>('');
  readonly reveal = input<RuImageReveal>('blur');
  readonly lazy = input(true);

  /** Whether the current `src` has loaded; resets when `src` changes. */
  readonly loaded = linkedSignal({ source: this.src, computation: () => false });
  private readonly photo = viewChild<ElementRef<HTMLImageElement>>('photo');

  constructor() {
    // A cached photo can finish before the load listener is bound.
    afterRenderEffect(() => {
      this.src();
      const img = this.photo()?.nativeElement;
      if (img?.complete && img.naturalWidth) this.loaded.set(true);
    });
  }
}
