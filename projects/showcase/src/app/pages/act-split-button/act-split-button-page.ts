import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButtonGroupVariant, RubyButtonSize, RubySplitButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyIcon, rubyCalendar, rubyGlobe, rubyZap } from '@reazndev/ruby-ui/icons';
import { RubyMenu, RubyMenuItem } from '@reazndev/ruby-ui/overlays';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-split-button-page',
  imports: [SC_KIT, RubySplitButton, RubyMenu, RubyMenuItem, RubyIcon, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Split button" lede="An action joined to its menu by a hairline seam.">
      <sc-section title="Variants">
        <ruby-split-button [menu]="menu" menuLabel="More deploy options" (action)="last.set('Deploy')">Deploy</ruby-split-button>
        <ruby-split-button variant="secondary" [menu]="menu" (action)="last.set('Export')">Export</ruby-split-button>
      </sc-section>

      <sc-section title="Sizes and disabled">
        <ruby-split-button size="sm" [menu]="menu" (action)="last.set('Save')">Save</ruby-split-button>
        <ruby-split-button size="lg" [menu]="menu" (action)="last.set('Publish')">Publish</ruby-split-button>
        <ruby-split-button disabled [menu]="menu">Deploy</ruby-split-button>
        <ruby-split-button variant="secondary" disabled [menu]="menu">Share</ruby-split-button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'primary')" aria-label="Variant">
            <button rubyToggle="primary">Primary</button>
            <button rubyToggle="secondary">Secondary</button>
          </ruby-segmented>
          <ruby-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
            <button rubyToggle="sm">Sm</button>
            <button rubyToggle="md">Md</button>
            <button rubyToggle="lg">Lg</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            <ruby-split-button [variant]="variant()" [size]="size()" [disabled]="disabled()" [menu]="menu" (action)="last.set('Deploy')">
              Deploy
            </ruby-split-button>
          </div>
        </div>
      </sc-section>

      <p class="last" aria-live="polite">{{ last() }}</p>
    </sc-page>

    <ng-template #menu>
      <ruby-menu>
        @for (item of items; track item.label) {
          <button rubyMenuItem (click)="last.set(item.label)"><ruby-icon [icon]="item.icon" />{{ item.label }}</button>
        }
      </ruby-menu>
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
    { label: 'Deploy to production', icon: rubyZap },
    { label: 'Schedule deploy', icon: rubyCalendar },
    { label: 'Open preview', icon: rubyGlobe },
  ];
  protected readonly last = signal('');
  protected readonly variant = signal<RubyButtonGroupVariant>('primary');
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly disabled = signal(false);
}
