import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  ElementRef,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';

import { RubyIndicator } from '../foundations/indicator/indicator';
import { hoverZone } from '../foundations/interactions/hover-zone';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';

/**
 * A row with `[rubyLead]`, title (default slot), `[rubyMeta]` and `[rubyTrail]` slots. Works on any
 * element: `<a rubyListItem href>` for navigation, `<button rubyListItem>` for actions.
 */
@Component({
  selector: '[rubyListItem], ruby-list-item',
  template: `
    <ng-content select="[rubyLead]" />
    <span class="ruby-list-title"><ng-content /></span>
    <ng-content select="[rubyMeta]" />
    <ng-content select="[rubyTrail]" />
  `,
  host: { class: 'ruby-list-item', '[attr.data-selected]': 'selected() ? "" : null' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyListItem {
  readonly selected = input(false, { transform: booleanAttribute });
  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
}

/**
 * - `plain`: rows on the surface around them.
 * - `tray`: rows in a −1 well; the selected row sinks into a pill.
 */
export type RubyListLook = 'plain' | 'tray';

/**
 * A vertical list of rows. The row nearest the pointer gets the hover fill (no dead zones between
 * rows), and the selected row sits in a sunken pill that springs from row to row.
 *
 *   <ruby-list look="tray">
 *     <a rubyListItem href="…" [selected]="…"><ruby-icon rubyLead … /> Title <span rubyMeta>2h</span></a>
 *   </ruby-list>
 *
 * Set roles on the rows yourself (links, buttons, or `role="listitem"` under `role="list"`).
 * For keyboard selection use the listbox instead.
 */
@Component({
  selector: 'ruby-list',
  imports: [RubyShape, RubyLayer, RubyIndicator],
  template: `
    <span
      class="ruby-list-thumb"
      rubyShape
      rubyLayer="-1"
      [rubyIndicator]="selected()"
    ></span>
    <ng-content />
  `,
  hostDirectives: [RubyShape],
  host: {
    class: 'ruby-list',
    '[attr.data-look]': 'look()',
    '[attr.data-layer]': 'look() === "tray" ? -1 : null',
  },
  styleUrl: './list.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyList {
  readonly look = input<RubyListLook>('plain');
  private readonly items = contentChildren(RubyListItem);
  protected readonly selected = computed(() => this.items().find((i) => i.selected())?.el ?? null);

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // Only rows that act light up; a display row with a button inside is not one target.
      const zone = hoverZone(host, ':scope > :is(a, button).ruby-list-item');
      destroyRef.onDestroy(() => zone.destroy());
    });
  }
}

export const RubyListImports = [RubyList, RubyListItem] as const;
