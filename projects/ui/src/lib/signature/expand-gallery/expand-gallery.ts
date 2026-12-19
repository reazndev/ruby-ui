import { BreakpointObserver } from '@angular/cdk/layout';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  output,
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
          <img
            rubyShapeClip
            [src]="item.src"
            alt=""
            draggable="false"
          />
          <span
            class="scrim"
            rubyShapeClip
          ></span>
          <span
            class="sheen"
            rubyShapeClip
          ></span>
          <span class="label">{{ item.label ?? number(i) }}</span>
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
