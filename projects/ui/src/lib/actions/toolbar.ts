import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgpRovingFocusItem, provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { NgpToolbar } from 'ng-primitives/toolbar';

import { RubyToolbarGroup, RubyToolbarToggle } from './toolbar-group';
import { RubyToolbarTip } from './toolbar-tip';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { RubyFuse } from '../foundations/fuse/fuse';
import { hoverZone } from '../foundations/interactions/hover-zone';
import { RubyShape } from '../foundations/shape/shape';
import { relatedNode, requireElement } from '../foundations/targets';

/** Items of a toolbar. A group's toggles are items too. */
export const RUBY_TOOLBAR_ITEM = '[rubyToolbarItem], .ruby-toolbar-toggle';
// The pick of a single group rides that group's sliding highlight instead.
const RUBY_FUSED_ITEM =
  "[data-layer='1'][data-paint='control']:not([data-disabled], .ruby-toolbar-group[data-type='single'] *)";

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
export function barHotItem(
  bar: HTMLElement,
  onHot?: (item: HTMLElement | null, prev: HTMLElement | null) => void,
): () => void {
  const zone = hoverZone(bar, RUBY_TOOLBAR_ITEM, onHot);
  const focusIn = (e: FocusEvent) => {
    const item = requireElement(e.target, Element).closest<HTMLElement>(RUBY_TOOLBAR_ITEM);
    if (item?.matches(':focus-visible') === true) {
      zone.set(item);
    }
  };
  const focusOut = (e: FocusEvent) => {
    if (!bar.contains(relatedNode(e.relatedTarget)) && !bar.matches(':hover')) {
      zone.set(null);
    }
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
export function injectBarHotItem(
  onHot?: (item: HTMLElement | null, prev: HTMLElement | null) => void,
): void {
  const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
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
  hostDirectives: [
    {
      directive: NgpRovingFocusItem,
      inputs: ['ngpRovingFocusItemDisabled: rubyToolbarItemDisabled'],
    },
  ],
})
export class RubyToolbarItem {}

/** The surface under a bar: a −1 well, or nothing for a bare row. */
export type RubyBarSurface = 'well' | 'none';

/**
 * A row of controls with arrow-key focus (ng-primitives toolbar) and nearest-item hover. Raised
 * items that sit side by side (selected toggles) fuse into one surface; a
 * separator or a gap between them ends the run. Toggles that share one value go in a
 * `ruby-toolbar-group`; a single-choice group slides one highlight to its pick instead.
 *
 *   <ruby-toolbar aria-label="Format">
 *     <button rubyIconButton rubyToolbarItem [icon]="rubyBold" aria-label="Bold"></button>
 *     <ruby-separator orientation="vertical" />
 *     <button rubyButton rubyToolbarItem variant="ghost">Insert</button>
 *   </ruby-toolbar>
 */
@Component({
  selector: 'ruby-toolbar',
  imports: [RubyFuse, RubyToolbarTip],
  template: `
    <ruby-fuse
      [items]="itemSelector"
      [on]="raisedSelector"
      [maxGap]="1"
      paint="quiet"
    />
    <ng-content />
    @if (tooltips()) {
      <ruby-toolbar-tip />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    { directive: NgpToolbar, inputs: ['ngpToolbarOrientation: orientation'] },
    RubyShape,
  ],
  providers: [RUBY_BAR_FOCUS_RING],
  host: {
    class: 'ruby-toolbar',
    '[attr.data-surface]': 'surface()',
    '[attr.data-layer]': 'surface() === "well" ? -1 : null',
  },
  styleUrl: './toolbar.scss',
})
export class RubyToolbar {
  readonly surface = input<RubyBarSurface>('well');

  /** Slide one tooltip between items with an accessible label. */
  readonly tooltips = input(injectRubyDefaults('toolbar').tooltips ?? false, {
    transform: booleanAttribute,
  });

  private readonly tip = viewChild(RubyToolbarTip);

  protected readonly itemSelector = RUBY_TOOLBAR_ITEM;
  protected readonly raisedSelector = RUBY_FUSED_ITEM;

  constructor() {
    injectBarHotItem((item) => this.tip()?.onHot(item));
  }
}

export const RubyToolbarImports = [
  RubyToolbar,
  RubyToolbarItem,
  RubyToolbarGroup,
  RubyToolbarToggle,
] as const;
