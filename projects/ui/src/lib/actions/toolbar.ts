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
} from '@angular/core';
import { NgpRovingFocusItem, provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { NgpToolbar } from 'ng-primitives/toolbar';
import { RubyFuse } from '../foundations/fuse';
import { hoverZone } from '../foundations/interactions';
import { RubyShape, type RubyLayerLevel } from '../foundations/shape';

/** Items of a toolbar or action bar. */
export const RUBY_TOOLBAR_ITEM = '[rubyToolbarItem]';
const RUBY_FUSED_ITEM = "[data-layer='1'][data-paint='control']:not([data-disabled])";

/**
 * A bar keeps its focus ring on its own element. ng-primitives' toolbar would otherwise store it in
 * the nearest ancestor's state, so bars side by side (one per message) would share one tab stop.
 * The bar still joins a ring that already exists above it; a tab panel starts a fresh one.
 */
export const RUBY_BAR_FOCUS_RING = provideRovingFocusGroupState({ inherit: false });

/**
 * No dead zones in a bar: the item nearest the pointer is hot, and keyboard focus moves the hot
 * item too, so hover and focus share one visual. Calls `onHot` whenever the hot item changes.
 */
export function barHotItem(bar: HTMLElement, onHot?: (item: HTMLElement | null, prev: HTMLElement | null) => void): () => void {
  const zone = hoverZone(bar, RUBY_TOOLBAR_ITEM, onHot);
  const focusIn = (e: FocusEvent) => {
    const item = (e.target as HTMLElement).closest<HTMLElement>(RUBY_TOOLBAR_ITEM);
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
 *   <button rubyIconButton rubyToolbarItem [icon]="rubyBold" aria-label="Bold"></button>
 */
@Directive({
  selector: '[rubyToolbarItem]',
  hostDirectives: [{ directive: NgpRovingFocusItem, inputs: ['ngpRovingFocusItemDisabled: rubyToolbarItemDisabled'] }],
})
export class RubyToolbarItem {}

/** A thin divider between groups of toolbar items. */
@Component({
  selector: 'ruby-toolbar-separator',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'separator', class: 'ruby-toolbar-separator', '[attr.aria-orientation]': '"vertical"' },
})
export class RubyToolbarSeparator {}

/** The surface under a bar: a −1 well, or nothing for a bare row. */
export type RubyBarSurface = 'well' | 'none';

const LAYER: Record<RubyBarSurface, RubyLayerLevel | null> = { well: -1, none: null };

/**
 * A row of controls with arrow-key focus (ng-primitives toolbar) and nearest-item hover. Raised
 * items that sit side by side (selected toggles) fuse into one surface; a
 * separator or a gap between them ends the run.
 *
 *   <ruby-toolbar aria-label="Format">
 *     <button rubyIconButton rubyToolbarItem [icon]="rubyBold" aria-label="Bold"></button>
 *     <ruby-toolbar-separator />
 *     <button rubyButton rubyToolbarItem variant="ghost">Insert</button>
 *   </ruby-toolbar>
 */
@Component({
  selector: 'ruby-toolbar',
  imports: [RubyFuse],
  template: '<ruby-fuse [items]="itemSelector" [on]="raisedSelector" [maxGap]="1" paint="quiet" /><ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpToolbar, inputs: ['ngpToolbarOrientation: orientation'] }, RubyShape],
  providers: [RUBY_BAR_FOCUS_RING],
  host: {
    class: 'ruby-toolbar',
    '[attr.data-surface]': 'surface()',
    '[attr.data-layer]': 'layer()',
  },
  styleUrl: './toolbar.scss',
})
export class RubyToolbar {
  readonly surface = input<RubyBarSurface>('well');

  protected readonly itemSelector = RUBY_TOOLBAR_ITEM;
  protected readonly raisedSelector = RUBY_FUSED_ITEM;

  constructor() {
    injectBarHotItem();
  }

  protected layer(): number | null {
    return LAYER[this.surface()];
  }
}

export const RubyToolbarImports = [RubyToolbar, RubyToolbarItem, RubyToolbarSeparator] as const;
