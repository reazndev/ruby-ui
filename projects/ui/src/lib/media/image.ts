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
import { RuSkeleton } from '../feedback/skeleton';
import { RuAspectFrame } from '../layout/aspect-frame';

/**
 * An image at a fixed ratio with G2 corners (it sits in `ru-aspect-frame`). While it loads, a
 * skeleton fills the frame; the photo then fades in and settles from 104%. Extra content
 * (a caption, a badge) is laid over the photo.
 *
 *   <ru-image src="cover.jpg" alt="Dunes" ratio="7/5" />
 */
@Component({
  selector: 'ru-image',
  imports: [RuAspectFrame, RuSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-image',
    '[attr.data-loaded]': 'loaded() ? "" : null',
  },
  template: `
    <ru-aspect-frame [ratio]="ratio()">
      @if (!loaded()) {
        <ru-skeleton class="ru-image-skeleton" shape="card" animate.leave="ru-image-skeleton-out" />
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
