import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  input,
  linkedSignal,
  output,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { RubySkeleton } from '../feedback/skeleton';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { RubyAspectFrame } from '../layout/aspect-frame';

/**
 * An image at a fixed ratio with G2 corners (it sits in `ruby-aspect-frame`). While it loads, a
 * skeleton fills the frame; the photo then fades in and settles from 104%. Extra content
 * (a caption, a badge) is laid over the photo.
 *
 *   <ruby-image src="cover.jpg" alt="Dunes" ratio="7/5" />
 */
@Component({
  selector: 'ruby-image',
  imports: [RubyAspectFrame, RubySkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-image',
    '[attr.data-loaded]': 'loaded() ? "" : null',
  },
  template: `
    <ruby-aspect-frame [ratio]="ratio()">
      @if (!loaded() && !failed()) {
        <ruby-skeleton
          class="ruby-image-skeleton"
          shape="card"
          animate.leave="ruby-image-skeleton-out"
        />
      }
      @if (src()) {
        <img
          #photo
          class="ruby-image-photo"
          [attr.referrerpolicy]="referrerPolicy()"
          [attr.crossorigin]="crossOrigin()"
          [src]="src()"
          [alt]="alt()"
          [attr.loading]="lazy() ? 'lazy' : null"
          decoding="async"
          draggable="false"
          (load)="loaded.set(true)"
          (error)="fail($event)"
        />
      }
      <ng-content />
    </ruby-aspect-frame>
  `,
  styleUrl: './image.scss',
})
export class RubyImage {
  readonly referrerPolicy = input<ReferrerPolicy>();
  readonly crossOrigin = input<'anonymous' | 'use-credentials'>();
  readonly src = input<string>('');
  readonly alt = input.required<string>();
  /** CSS aspect ratio, e.g. `7/5`, `16/9`, `1`. */
  readonly ratio = input<string | number>('7/5');
  readonly lazy = input(injectRubyDefaults('image').lazy ?? true, { transform: booleanAttribute });
  readonly errored = output<Event>();
  protected readonly failed = linkedSignal({ source: this.src, computation: () => false });

  /** Whether the current `src` has loaded; resets when `src` changes. */
  readonly loaded = linkedSignal({ source: this.src, computation: () => false });
  private readonly photo = viewChild<ElementRef<HTMLImageElement>>('photo');

  constructor() {
    // A cached photo can finish before the load listener is bound.
    afterRenderEffect(() => {
      this.src();
      const img = this.photo()?.nativeElement;
      if (img?.complete === true && Boolean(img.naturalWidth)) {
        this.loaded.set(true);
      }
    });
  }

  protected fail(event: Event): void {
    this.failed.set(true);
    this.errored.emit(event);
  }
}
