import { BreakpointObserver } from '@angular/cdk/layout';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  inject,
  input,
  model,
  output,
  TemplateRef,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NgpRovingFocusGroup, NgpRovingFocusItem } from 'ng-primitives/roving-focus';
import { map } from 'rxjs';

import { RubyHoverZone } from '../../foundations/interactions/hover-zone';
import { RubyInteractive } from '../../foundations/interactions/interactive';
import { notchShape } from '../../foundations/shape/kinds';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyIcon } from '../../icons/icon';
import { rubyArrowUpRight } from '../../icons/icons';
import { RubyShapeClip } from '../../layout/shape-clip';

export interface RubyGalleryItem {
  readonly src: string;
  /** Describes the image; it is the strip's accessible name. */
  readonly alt: string;
  /** A short label on the wide strip, an index or one word. Defaults to the number. */
  readonly label?: string;
}

export interface RubyGalleryCaptionContext {
  readonly $implicit: RubyGalleryItem;
  readonly index: number;
  /** The strip is the wide one. */
  readonly active: boolean;
}

/**
 * Custom caption for each strip of `ruby-expand-gallery` and `ruby-hover-expand-gallery`. The strip
 * keeps `alt` as its accessible name, so the caption is visual only.
 *
 *   <ng-template rubyGalleryCaption let-item let-index="index">{{ item.label }}</ng-template>
 */
@Directive({ selector: 'ng-template[rubyGalleryCaption]' })
export class RubyGalleryCaption {
  static ngTemplateContextGuard(
    _dir: RubyGalleryCaption,
    _context: unknown,
  ): _context is RubyGalleryCaptionContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyGalleryCaptionContext>>(TemplateRef);
}

/**
 * Custom media for each strip of `ruby-expand-gallery` and `ruby-hover-expand-gallery`, in place of
 * the photo: a video, an illustration or a composed cover. It fills the strip and is clipped to its
 * outline. The strip stays the button, named by `alt`, so keep the media visual only, with no
 * buttons, links or controls.
 *
 *   <ng-template rubyGalleryMedia let-item><video [src]="item.src" muted autoplay loop></video></ng-template>
 */
@Directive({ selector: 'ng-template[rubyGalleryMedia]' })
export class RubyGalleryMedia {
  static ngTemplateContextGuard(
    _dir: RubyGalleryMedia,
    _context: unknown,
  ): _context is RubyGalleryCaptionContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyGalleryCaptionContext>>(TemplateRef);
}

/** `auto` is horizontal on wide screens and vertical below 640px. */
export type RubyGalleryOrientation = 'auto' | 'horizontal' | 'vertical';

/**
 * A row of image strips; the one under the pointer (or keyboard focus) widens while the others
 * make room, and the wide strip carries a round open button in a corner notch. Arrow keys move
 * the wide strip, Enter or a click opens it. On touch the first tap widens a strip and the second
 * opens it. Media is clipped to the strip's G2 outline.
 *
 *   <ruby-expand-gallery [items]="covers" (opened)="open($event)" />
 */
@Component({
  selector: 'ruby-expand-gallery',
  imports: [
    NgTemplateOutlet,
    NgpRovingFocusGroup,
    NgpRovingFocusItem,
    RubyHoverZone,
    RubyInteractive,
    RubyShape,
    RubyLayer,
    RubyShapeClip,
    RubyIcon,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="strips"
      ngpRovingFocusGroup
      [ngpRovingFocusGroupOrientation]="vertical() ? 'vertical' : 'horizontal'"
      rubyHoverZone=".strip"
      (rubyHoverZoneChange)="$event && active.set(+$event.dataset['i']!)"
    >
      @for (item of items(); track item.src; let i = $index) {
        <button
          type="button"
          class="strip"
          ngpRovingFocusItem
          rubyInteractive
          [rubyShape]="notch"
          [rubyShapeTarget]="badge"
          rubyLayer="-1"
          [attr.data-i]="i"
          [attr.data-active]="selected() === i ? '' : null"
          [attr.aria-label]="item.alt"
          [attr.aria-current]="selected() === i ? 'true' : null"
          (pointerdown)="preview = $event.pointerType === 'touch' && selected() !== i"
          (pointercancel)="preview = false"
          (focus)="active.set(i)"
          (click)="activate(i, item, $event)"
        >
          @if (media(); as media) {
            <span
              class="art"
              rubyShapeClip
              aria-hidden="true"
            >
              <ng-container
                *ngTemplateOutlet="
                  media.template;
                  context: { $implicit: item, index: i, active: selected() === i }
                "
              />
            </span>
          } @else {
            <img
              rubyShapeClip
              [src]="item.src"
              alt=""
              draggable="false"
            />
          }
          <span
            class="scrim"
            rubyShapeClip
          ></span>
          <span
            class="sheen"
            rubyShapeClip
          ></span>
          <span class="label">
            @if (caption(); as caption) {
              <ng-container
                *ngTemplateOutlet="
                  caption.template;
                  context: { $implicit: item, index: i, active: selected() === i }
                "
              />
            } @else {
              <ng-container>{{ item.label ?? number(i) }}</ng-container>
            }
          </span>
          <span
            #badge
            class="badge"
            rubyShape
            rubyLayer="1"
            rubyPaint="control"
          >
            <ruby-icon [icon]="rubyArrowUpRight" />
          </span>
        </button>
      }
    </div>
  `,
  styleUrl: './expand-gallery.scss',
  host: {
    class: 'ruby-expand-gallery',
    '[attr.data-orientation]': 'vertical() ? "vertical" : "horizontal"',
  },
})
export class RubyExpandGallery {
  readonly items = input.required<readonly RubyGalleryItem[]>();
  readonly orientation = input<RubyGalleryOrientation>('auto');
  /** Index of the wide strip. */
  readonly active = model(0);
  protected readonly selected = computed(() => {
    const index = this.active();
    return Number.isInteger(index) && index >= 0 && index < this.items().length ? index : 0;
  });
  readonly opened = output<RubyGalleryItem>();
  protected readonly caption = contentChild(RubyGalleryCaption);
  protected readonly media = contentChild(RubyGalleryMedia);

  private readonly narrow = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 639.98px)')
      .pipe(map((s) => s.matches)),
    { initialValue: false },
  );
  protected readonly vertical = computed(() => {
    const o = this.orientation();
    return o === 'vertical' || (o === 'auto' && this.narrow());
  });

  protected readonly notch = notchShape;
  protected readonly rubyArrowUpRight = rubyArrowUpRight;

  protected preview = false;

  protected number(i: number): string {
    return String(i + 1).padStart(2, '0');
  }

  /** The wide strip opens; a narrow one (tapped on touch) widens first. */
  protected activate(i: number, item: RubyGalleryItem, event: MouseEvent): void {
    const preview = this.preview && event.detail > 0;
    this.preview = false;
    if (!preview && this.selected() === i) {
      this.opened.emit(item);
    } else {
      this.active.set(i);
    }
  }
}
