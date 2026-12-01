import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuButtonSize,
  RuButtonVariant,
  RuIconButton,
  RuSegmented,
  RuSwitch,
  RuToggle,
  ruBell,
  ruCopy,
  ruHeart,
  ruMoreHorizontal,
  ruPlus,
  ruSettings,
  ruTrash2,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-icon-button-page',
  imports: [SC_KIT, RuIconButton, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Icon button" lede="A ghost square by default; set variant=&quot;raised&quot; round for a raised circle. Always with an accessible name.">
      <sc-versions>
        <sc-version name="Default" label="Ghost square">
          @for (i of icons; track i.label) {
            <button ruIconButton [icon]="i.icon" [aria-label]="i.label"></button>
          }
        </sc-version>
        <sc-version name="Option" label="Raised round">
          @for (i of icons; track i.label) {
            <button ruIconButton variant="raised" round [icon]="i.icon" [aria-label]="i.label"></button>
          }
          <button ruIconButton variant="primary" round [icon]="plus" aria-label="New"></button>
        </sc-version>
      </sc-versions>

      <sc-section title="Variants">
        <button ruIconButton variant="ghost" [icon]="settings" aria-label="Ghost"></button>
        <button ruIconButton variant="secondary" [icon]="settings" aria-label="Secondary"></button>
        <button ruIconButton variant="raised" [icon]="settings" aria-label="Raised"></button>
        <button ruIconButton variant="primary" round [icon]="plus" aria-label="Primary"></button>
        <button ruIconButton variant="danger" round [icon]="trash" aria-label="Danger"></button>
      </sc-section>

      <sc-section title="Sizes">
        <button ruIconButton size="sm" variant="raised" [icon]="settings" aria-label="Small settings"></button>
        <button ruIconButton variant="raised" [icon]="settings" aria-label="Medium settings"></button>
        <button ruIconButton size="lg" variant="raised" [icon]="settings" aria-label="Large settings"></button>
        <button ruIconButton size="sm" variant="primary" round [icon]="plus" aria-label="Small new"></button>
        <button ruIconButton variant="primary" round [icon]="plus" aria-label="Medium new"></button>
        <button ruIconButton size="lg" variant="primary" round [icon]="plus" aria-label="Large new"></button>
      </sc-section>

      <sc-section title="Loading and disabled">
        <button ruIconButton variant="raised" [icon]="copy" aria-label="Copy" [loading]="busy()" (click)="run()"></button>
        <button ruIconButton variant="danger" round [icon]="trash" aria-label="Delete" [loading]="busy()" (click)="run()"></button>
        <button ruIconButton [icon]="bell" aria-label="Notifications" disabled></button>
        <button ruIconButton variant="raised" [icon]="bell" aria-label="Notifications" disabled></button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <button
              ruIconButton
              [variant]="variant()"
              [size]="size()"
              [round]="round()"
              [loading]="tweakLoading()"
              [disabled]="tweakDisabled()"
              [icon]="settings"
              aria-label="Settings"
            ></button>
          </div>
          <div class="controls">
            <ru-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'ghost')" aria-label="Variant">
              <button ruToggle="ghost">Ghost</button>
              <button ruToggle="secondary">Secondary</button>
              <button ruToggle="raised">Raised</button>
              <button ruToggle="primary">Primary</button>
              <button ruToggle="danger">Danger</button>
            </ru-segmented>
            <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
              <button ruToggle="sm">Sm</button>
              <button ruToggle="md">Md</button>
              <button ruToggle="lg">Lg</button>
            </ru-segmented>
            <ru-switch [(checked)]="round">Round</ru-switch>
            <ru-switch [(checked)]="tweakLoading">Loading</ru-switch>
            <ru-switch [(checked)]="tweakDisabled">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
    .stage { display: flex; align-items: center; min-height: 44px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
  `,
})
export class ActIconButtonPage {
  protected readonly icons = [
    { icon: ruCopy, label: 'Copy' },
    { icon: ruHeart, label: 'Like' },
    { icon: ruBell, label: 'Notifications' },
    { icon: ruMoreHorizontal, label: 'More' },
  ];
  protected readonly plus = ruPlus;
  protected readonly settings = ruSettings;
  protected readonly copy = ruCopy;
  protected readonly trash = ruTrash2;
  protected readonly bell = ruBell;
  protected readonly busy = signal(false);

  protected readonly variant = signal<RuButtonVariant>('ghost');
  protected readonly size = signal<RuButtonSize>('md');
  protected readonly round = signal(false);
  protected readonly tweakLoading = signal(false);
  protected readonly tweakDisabled = signal(false);

  protected run(): void {
    this.busy.set(true);
    setTimeout(() => this.busy.set(false), 1800);
  }
}
