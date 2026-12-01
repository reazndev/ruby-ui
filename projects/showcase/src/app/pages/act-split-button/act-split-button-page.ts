import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuButtonGroupVariant,
  RuButtonSize,
  RuIcon,
  RuMenu,
  RuMenuItem,
  RuSegmented,
  RuSplitButton,
  RuSwitch,
  RuToggle,
  ruCalendar,
  ruGlobe,
  ruZap,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-split-button-page',
  imports: [SC_KIT, RuSplitButton, RuMenu, RuMenuItem, RuIcon, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Split button" lede="An action joined to its menu by a hairline seam.">
      <sc-section title="Variants">
        <ru-split-button [menu]="menu" menuLabel="More deploy options" (action)="last.set('Deploy')">Deploy</ru-split-button>
        <ru-split-button variant="raised" [menu]="menu" (action)="last.set('Share')">Share</ru-split-button>
        <ru-split-button variant="secondary" [menu]="menu" (action)="last.set('Export')">Export</ru-split-button>
      </sc-section>

      <sc-section title="Sizes and disabled">
        <ru-split-button size="sm" [menu]="menu" (action)="last.set('Save')">Save</ru-split-button>
        <ru-split-button size="lg" [menu]="menu" (action)="last.set('Publish')">Publish</ru-split-button>
        <ru-split-button disabled [menu]="menu">Deploy</ru-split-button>
        <ru-split-button variant="raised" disabled [menu]="menu">Share</ru-split-button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <ru-split-button [variant]="variant()" [size]="size()" [disabled]="disabled()" [menu]="menu" (action)="last.set('Deploy')">
              Deploy
            </ru-split-button>
          </div>
          <div class="controls">
            <ru-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'primary')" aria-label="Variant">
              <button ruToggle="primary">Primary</button>
              <button ruToggle="raised">Raised</button>
              <button ruToggle="secondary">Secondary</button>
            </ru-segmented>
            <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
              <button ruToggle="sm">Sm</button>
              <button ruToggle="md">Md</button>
              <button ruToggle="lg">Lg</button>
            </ru-segmented>
            <ru-switch [(checked)]="disabled">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>

      <p class="last" aria-live="polite">{{ last() }}</p>
    </sc-page>

    <ng-template #menu>
      <ru-menu>
        @for (item of items; track item.label) {
          <button ruMenuItem (click)="last.set(item.label)"><ru-icon [icon]="item.icon" />{{ item.label }}</button>
        }
      </ru-menu>
    </ng-template>
  `,
  styles: `
    .last { margin: 0; min-height: 1em; font-size: 12px; color: var(--fg-3); }
    .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
    .stage { display: flex; align-items: center; min-height: 44px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
  `,
})
export class ActSplitButtonPage {
  protected readonly items = [
    { label: 'Deploy to production', icon: ruZap },
    { label: 'Schedule deploy', icon: ruCalendar },
    { label: 'Open preview', icon: ruGlobe },
  ];
  protected readonly last = signal('');
  protected readonly variant = signal<RuButtonGroupVariant>('primary');
  protected readonly size = signal<RuButtonSize>('md');
  protected readonly disabled = signal(false);
}
