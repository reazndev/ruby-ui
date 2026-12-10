import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
} from '@angular/core';
import { RuIndicator } from '../foundations/indicator/indicator';
import { hoverZone } from '../foundations/interactions/hover-zone';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';

/**
 * A row with `[ruLead]`, title (default slot), `[ruMeta]` and `[ruTrail]` slots. Works on any
 * element: `<a ruListItem href>` for navigation, `<button ruListItem>` for actions.
 */
@Component({
  selector: '[ruListItem], ru-list-item',
  template: `
    <ng-content select="[ruLead]" />
    <span class="ru-list-title"><ng-content /></span>
    <ng-content select="[ruMeta]" />
    <ng-content select="[ruTrail]" />
  `,
  host: { class: 'ru-list-item', '[attr.data-selected]': 'selected() ? "" : null' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuListItem {
  readonly selected = input(false, { transform: booleanAttribute });
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
}

/**
 * - `plain`: rows on the surface around them.
 * - `tray`: rows in a −1 well; the selected row rises out of it.
 */
export type RuListLook = 'plain' | 'tray';

/**
 * A vertical list of rows. The row nearest the pointer gets the hover fill (no dead zones between
 * rows), and the selected row sits on a raised (+1) thumb that springs from row to row.
 *
 *   <ru-list look="tray">
 *     <a ruListItem href="…" [selected]="…"><ru-icon ruLead … /> Title <span ruMeta>2h</span></a>
 *   </ru-list>
 *
 * Set roles on the rows yourself (links, buttons, or `role="listitem"` under `role="list"`).
 * For keyboard selection use the selectable list (listbox) instead.
 */
@Component({
  selector: 'ru-list',
  imports: [RuShape, RuLayer, RuIndicator],
  template: `<span class="ru-list-thumb" ruShape ruLayer="1" [ruIndicator]="selected()"></span><ng-content />`,
  hostDirectives: [RuShape],
  host: { class: 'ru-list', '[attr.data-look]': 'look()', '[attr.data-layer]': 'look() === "tray" ? -1 : null' },
  styleUrl: './list.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuList {
  readonly look = input<RuListLook>('plain');
  private readonly items = contentChildren(RuListItem);
  protected readonly selected = computed(() => this.items().find((i) => i.selected())?.el ?? null);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(host, ':scope > .ru-list-item');
      destroyRef.onDestroy(() => zone.destroy());
    });
  }
}
