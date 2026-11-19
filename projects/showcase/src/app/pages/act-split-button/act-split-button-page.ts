import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgpMenu, NgpMenuItem } from 'ng-primitives/menu';
import { RuIcon, RuLayer, RuShape, RuSplitButton, ruCalendar, ruGlobe, ruZap } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-split-button-page',
  imports: [SC_KIT, RuSplitButton, NgpMenu, NgpMenuItem, RuShape, RuLayer, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Split button" lede="An action joined to its menu.">
      <sc-versions>
        <sc-version name="A" label="Hairline seam">
          <ru-split-button [menu]="menu" menuLabel="More deploy options" (action)="last.set('Deploy')">Deploy</ru-split-button>
          <ru-split-button variant="secondary" [menu]="menu" (action)="last.set('Share')">Share</ru-split-button>
        </sc-version>
        <sc-version name="B" label="Pinched seam">
          <ru-split-button seam="pinch" [menu]="menu" menuLabel="More deploy options" (action)="last.set('Deploy')">Deploy</ru-split-button>
          <ru-split-button seam="pinch" variant="secondary" [menu]="menu" (action)="last.set('Share')">Share</ru-split-button>
        </sc-version>
      </sc-versions>

      <sc-section title="Sizes and disabled">
        <ru-split-button size="sm" [menu]="menu">Save</ru-split-button>
        <ru-split-button size="lg" [menu]="menu">Publish</ru-split-button>
        <ru-split-button disabled [menu]="menu">Deploy</ru-split-button>
      </sc-section>
      <p class="last">{{ last() }}</p>
    </sc-page>

    <ng-template #menu>
      <div class="menu" ngpMenu ruShape ruLayer="2">
        @for (item of items; track item.label) {
          <button class="mi" ngpMenuItem (click)="last.set(item.label)"><ru-icon [icon]="item.icon" />{{ item.label }}</button>
        }
      </div>
    </ng-template>
  `,
  styles: `
    .menu { position: absolute; display: flex; flex-direction: column; min-width: 200px; padding: 4px; border-radius: 14px; z-index: var(--z-popover); transform-origin: var(--ngp-menu-transform-origin); animation: menu-in var(--t-enter) var(--ease-spring); }
    .mi { display: flex; align-items: center; gap: 10px; height: 32px; padding: 0 10px; border: 0; border-radius: 10px; background: transparent; color: var(--fg); font: 500 13px var(--font); text-align: left; cursor: pointer; outline: none; }
    .mi ru-icon { color: var(--fg-3); font-size: 16px; }
    .mi:is([data-hover], [data-focus-visible]) { background: var(--hover-fill); }
    .last { margin: 0; min-height: 1em; font-size: 12px; color: var(--fg-3); }
    @keyframes menu-in { from { opacity: 0; transform: scale(0.92); } }
  `,
})
export class ActSplitButtonPage {
  protected readonly items = [
    { label: 'Deploy to production', icon: ruZap },
    { label: 'Schedule deploy', icon: ruCalendar },
    { label: 'Open preview', icon: ruGlobe },
  ];
  protected readonly last = signal('');
}
