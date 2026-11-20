import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { NgpRovingFocusItem } from 'ng-primitives/roving-focus';
import { NgpToolbar } from 'ng-primitives/toolbar';
import { hoverZone } from '../foundations/interactions';
import { RuShape } from '../foundations/shape';
import { injectToolbarFuse } from './toolbar-fuse';

/** Items of a toolbar or action bar. */
export const RU_TOOLBAR_ITEM = '[ruToolbarItem]';

/**
 * No dead zones in a bar: the item nearest the pointer is hot, and keyboard focus moves the hot
 * item too, so hover and focus share one visual. Calls `onHot` whenever the hot item changes.
 */
export function barHotItem(bar: HTMLElement, onHot?: (item: HTMLElement | null, prev: HTMLElement | null) => void): () => void {
  const zone = hoverZone(bar, RU_TOOLBAR_ITEM, onHot);
  const focusIn = (e: FocusEvent) => {
    const item = (e.target as HTMLElement).closest<HTMLElement>(RU_TOOLBAR_ITEM);
    if (item?.matches(':focus-visible')) zone.set(item);
  };
  const focusOut = (e: FocusEvent) => {
    if (!bar.contains(e.relatedTarget as Node | null) && !bar.matches(':hover')) zone.set(null);
  };
  bar.addEventListener('focusin', focusIn);
  bar.addEventListener('focusout', focusOut);
  return () => {
    zone.destroy();
    bar.removeEventListener('focusin', focusIn);
    bar.removeEventListener('focusout', focusOut);
  };
}

/** Wires the hot-item tracking for a bar host and tears it down with it. */
export function injectBarHotItem(onHot?: (item: HTMLElement | null, prev: HTMLElement | null) => void): void {
  const host: HTMLElement = inject(ElementRef).nativeElement;
  let stop: (() => void) | undefined;
  afterNextRender(() => (stop = barHotItem(host, onHot)));
  inject(DestroyRef).onDestroy(() => stop?.());
}

/**
 * Marks a control as a toolbar item: it joins the arrow-key focus ring (one tab stop for the
 * whole bar) and the nearest-item hover.
 *
 *   <button ruIconButton ruToolbarItem [icon]="ruBold" aria-label="Bold"></button>
 */
@Directive({
  selector: '[ruToolbarItem]',
  hostDirectives: [{ directive: NgpRovingFocusItem, inputs: ['ngpRovingFocusItemDisabled: ruToolbarItemDisabled'] }],
})
export class RuToolbarItem {}

/** A thin divider between groups of toolbar items. */
@Component({
  selector: 'ru-toolbar-separator',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'separator', class: 'ru-toolbar-separator', '[attr.aria-orientation]': '"vertical"' },
})
export class RuToolbarSeparator {}

/** The surface under a bar: a −2 well, or nothing for a bare row. */
export type RuBarSurface = 'well' | 'none';

const LAYER: Record<RuBarSurface, number | null> = { well: -2, none: null };

/**
 * A row of controls with arrow-key focus (ng-primitives toolbar) and nearest-item hover. Raised
 * items that sit side by side (selected toggles, secondary icon buttons) fuse into one surface; a
 * separator or a gap between them ends the run.
 *
 *   <ru-toolbar aria-label="Format">
 *     <button ruIconButton ruToolbarItem [icon]="ruBold" aria-label="Bold"></button>
 *     <ru-toolbar-separator />
 *     <button ruButton ruToolbarItem variant="ghost">Insert</button>
 *   </ru-toolbar>
 */
@Component({
  selector: 'ru-toolbar',
  imports: [RuShape],
  template: '<span #fuse class="ru-toolbar-fuse" [ruShape]="fuseKind" data-layer="1" data-paint="control" aria-hidden="true"></span><ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpToolbar, inputs: ['ngpToolbarOrientation: orientation'] }, RuShape],
  host: {
    class: 'ru-toolbar',
    '[attr.data-surface]': 'surface()',
    '[attr.data-layer]': 'layer()',
  },
  styleUrl: './toolbar.scss',
})
export class RuToolbar {
  readonly surface = input<RuBarSurface>('well');

  private readonly fuse = viewChild.required('fuse', { read: RuShape });
  protected readonly fuseKind = injectToolbarFuse(RU_TOOLBAR_ITEM, () => this.fuse());

  constructor() {
    injectBarHotItem();
  }

  protected layer(): number | null {
    return LAYER[this.surface()];
  }
}
