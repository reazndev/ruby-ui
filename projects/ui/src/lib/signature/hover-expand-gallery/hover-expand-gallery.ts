import { BreakpointObserver } from '@angular/cdk/layout';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NgpRovingFocusGroup, NgpRovingFocusItem } from 'ng-primitives/roving-focus';
import { map } from 'rxjs';

import { RubyHoverZone } from '../../foundations/interactions/hover-zone';
import { RubyInteractive } from '../../foundations/interactions/interactive';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyShapeClip } from '../../layout/shape-clip';
import {
  RubyGalleryCaption,
  type RubyGalleryItem,
  RubyGalleryMedia,
} from '../expand-gallery/expand-gallery';

/**
 * A selection-only photo showpiece inspired by Skiper UI's ExpandOnHover.
 * https://skiper-ui.com/v1/skiper52
 *
 * Hover, focus or tap to expand one image. The last image stays wide after leaving the strip.
 */
@Component({
  selector: 'ruby-hover-expand-gallery',
  imports: [
    NgTemplateOutlet,
    NgpRovingFocusGroup,
    NgpRovingFocusItem,
    RubyHoverZone,
    RubyInteractive,
    RubyLayer,
    RubyShape,
    RubyShapeClip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ruby-hover-expand-gallery',
    role: 'group',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-keyboard]': 'keyboard() ? "" : null',
  },
  template: `
    <div
      class="strip"
      ngpRovingFocusGroup
      [ngpRovingFocusGroupOrientation]="orientation()"
      rubyHoverZone=".tile"
      (rubyHoverZoneChange)="hover($event)"
    >
      @for (item of items(); track item.src; let i = $index) {
        <button
          #tile
          type="button"
          class="tile"
          ngpRovingFocusItem
          rubyInteractive
          rubyShape
          rubyLayer="-1"
          [attr.data-index]="i"
          [attr.data-active]="selected() === i ? '' : null"
          [attr.aria-current]="selected() === i ? 'true' : null"
          [attr.aria-label]="item.alt"
          (focus)="tile.matches(':focus-visible') && select(i, true)"
          (click)="select(i, $event.detail === 0)"
        >
          <span
            class="media"
            rubyShapeClip
            aria-hidden="true"
          >
            @if (media(); as media) {
              <span class="art">
                <ng-container
                  *ngTemplateOutlet="
                    media.template;
                    context: { $implicit: item, index: i, active: selected() === i }
                  "
                />
              </span>
            } @else {
              <img
                [src]="item.src"
                alt=""
                draggable="false"
              />
            }
            <span class="caption">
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
          </span>
        </button>
      }
    </div>
  `,
  styleUrl: './hover-expand-gallery.scss',
})
export class RubyHoverExpandGallery {
  /** Image sources, accessible names, and optional short captions. */
  readonly items = input.required<readonly RubyGalleryItem[]>();
  /** Index of the expanded image. Defaults to the second image, or the first if there is only one. */
  readonly active = model(1);
  protected readonly caption = contentChild(RubyGalleryCaption);
  protected readonly media = contentChild(RubyGalleryMedia);

  protected readonly selected = computed(() => {
    const index = this.active();
    return Number.isInteger(index) && index >= 0 && index < this.items().length ? index : 0;
  });
  protected readonly keyboard = signal(false);
  protected readonly orientation = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 639.98px)')
      .pipe(map(({ matches }) => (matches ? ('vertical' as const) : ('horizontal' as const)))),
    { initialValue: 'horizontal' },
  );

  protected hover(tile: HTMLElement | null): void {
    if (tile) {
      this.select(Number(tile.dataset['index']), false);
    }
  }

  protected select(index: number, keyboard: boolean): void {
    this.keyboard.set(keyboard);
    this.active.set(index);
  }

  protected number(index: number): string {
    return `# ${String(index + 1).padStart(2, '0')}`;
  }
}
