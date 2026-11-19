import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject, input, model, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { NgpRovingFocusGroup, NgpRovingFocusItem } from 'ng-primitives/roving-focus';
import { RuHoverZone } from '../../foundations/interactions/hover-zone';
import { RuInteractive } from '../../foundations/interactions/interactive';
import { RuLayer } from '../../foundations/shape/layer';
import { RuShape } from '../../foundations/shape/shape';
import { notchShape } from '../../foundations/shape/kinds';
import { RuIcon } from '../../icons/icon';
import { ruArrowUpRight } from '../../icons/icons';
import { RuShapeClip } from '../shape-clip/shape-clip';

export interface RuGalleryItem {
  readonly src: string;
  /** Describes the image; it is the strip's accessible name. */
  readonly alt: string;
  /** A short label on the wide strip, an index or one word. Defaults to the number. */
  readonly label?: string;
}

/**
 * - `notch`: the wide strip carries a round open button in a corner notch.
 * - `fisheye`: width falls off with distance from the wide strip, like a dock.
 * - `focus`: neighbours stay narrow and blur and dim with distance; only the wide strip is sharp.
 */
export type RuGalleryVariant = 'notch' | 'fisheye' | 'focus';

/** `auto` is horizontal on wide screens and vertical below 640px. */
export type RuGalleryOrientation = 'auto' | 'horizontal' | 'vertical';

/**
 * A row of image strips; the one under the pointer (or keyboard focus) widens while the others
 * make room. Arrow keys move the wide strip, Enter or a click opens it. On touch the first tap
 * widens a strip and the second opens it. Media is clipped to the strip's G2 outline.
 *
 *   <ru-expand-gallery [items]="covers" variant="notch" (opened)="open($event)" />
 */
@Component({
  selector: 'ru-expand-gallery',
  imports: [NgpRovingFocusGroup, NgpRovingFocusItem, RuHoverZone, RuInteractive, RuShape, RuLayer, RuShapeClip, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="strips"
      ngpRovingFocusGroup
      [ngpRovingFocusGroupOrientation]="vertical() ? 'vertical' : 'horizontal'"
      ruHoverZone=".strip"
      (ruHoverZoneChange)="$event && active.set(+$event.dataset['i']!)"
    >
      @for (item of items(); track item.src; let i = $index) {
        <button
          type="button"
          class="strip"
          ngpRovingFocusItem
          ruInteractive
          [ruShape]="variant() === 'notch' ? notch : ''"
          [ruShapeTarget]="badge"
          ruLayer="1"
          [attr.data-i]="i"
          [attr.data-active]="active() === i ? '' : null"
          [attr.aria-label]="item.alt"
          [attr.aria-current]="active() === i ? 'true' : null"
          [style.--d]="distance(i)"
          (focus)="active.set(i)"
          (click)="activate(i, item)"
        >
          <img ruShapeClip [src]="item.src" alt="" draggable="false" />
          <span class="scrim" ruShapeClip></span>
          <span class="sheen" ruShapeClip></span>
          <span class="label">{{ item.label ?? number(i) }}</span>
          <span #badge class="badge" ruShape ruLayer="1" ruPaint="control">
            <ru-icon [icon]="ruArrowUpRight" />
          </span>
        </button>
      }
    </div>
  `,
  styleUrl: './expand-gallery.scss',
  host: {
    class: 'ru-expand-gallery',
    '[attr.data-variant]': 'variant()',
    '[attr.data-orientation]': 'vertical() ? "vertical" : "horizontal"',
  },
})
export class RuExpandGallery {
  readonly items = input.required<readonly RuGalleryItem[]>();
  readonly variant = input<RuGalleryVariant>('notch');
  readonly orientation = input<RuGalleryOrientation>('auto');
  /** Index of the wide strip. */
  readonly active = model(0);
  readonly opened = output<RuGalleryItem>();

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
  protected readonly ruArrowUpRight = ruArrowUpRight;

  protected distance(i: number): number {
    return Math.abs(i - this.active());
  }

  protected number(i: number): string {
    return String(i + 1).padStart(2, '0');
  }

  /** The wide strip opens; a narrow one (tapped on touch) widens first. */
  protected activate(i: number, item: RuGalleryItem): void {
    if (this.active() === i) this.opened.emit(item);
    else this.active.set(i);
  }
}
