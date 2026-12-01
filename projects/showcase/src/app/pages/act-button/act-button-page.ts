import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuButton,
  RuButtonSize,
  RuButtonVariant,
  RuLayer,
  RuSegmented,
  RuShape,
  RuSwitch,
  RuToggle,
  ruArrowRight,
  ruPlus,
  ruTrash2,
  ruUpload,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-button-page',
  imports: [SC_KIT, RuButton, RuShape, RuLayer, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Button" lede="Primary and danger wear the pillow cap; secondary is a quiet neutral fill; raised is the +1 control cap.">
      <sc-section title="Variants">
        <button ruButton variant="primary" [icon]="plus">New</button>
        <button ruButton variant="secondary">Cancel</button>
        <button ruButton variant="raised">Duplicate</button>
        <button ruButton variant="ghost">Skip</button>
        <button ruButton variant="danger" [icon]="trash">Delete</button>
      </sc-section>

      <sc-section title="Quiet button across surfaces">
        <div class="surfaces">
          <div class="surface" ruShape ruLayer="0">
            <span class="tag">Ground (0)</span>
            <div class="row">
              <button ruButton>Cancel</button>
              <button ruButton variant="primary">Save</button>
            </div>
          </div>
          <div class="surface" ruShape ruLayer="1">
            <span class="tag">Raised card (+1)</span>
            <div class="row">
              <button ruButton>Cancel</button>
              <button ruButton variant="primary">Save</button>
            </div>
          </div>
          <div class="surface" ruShape ruLayer="-2">
            <span class="tag">Well (−2)</span>
            <div class="row">
              <button ruButton>Cancel</button>
              <button ruButton variant="primary">Save</button>
            </div>
          </div>
          <div class="surface" ruShape ruLayer="2">
            <span class="tag">Dialog (+2)</span>
            <div class="row">
              <button ruButton>Cancel</button>
              <button ruButton variant="primary">Save</button>
            </div>
          </div>
        </div>
      </sc-section>

      <sc-section title="Sizes">
        <button ruButton variant="primary" size="sm">Small</button>
        <button ruButton variant="primary">Medium</button>
        <button ruButton variant="primary" size="lg">Large</button>
        <button ruButton size="sm">Small</button>
        <button ruButton>Medium</button>
        <button ruButton size="lg">Large</button>
      </sc-section>

      <sc-section title="Icons">
        <button ruButton variant="primary" [icon]="upload">Upload</button>
        <button ruButton [iconEnd]="arrow">Continue</button>
        <a ruButton variant="ghost" href="#" [iconEnd]="arrow" (click)="$event.preventDefault()">Docs</a>
      </sc-section>

      <sc-section title="Loading">
        <button ruButton variant="primary" [loading]="loading()" (click)="load()">Publish</button>
        <button ruButton [loading]="loading()" (click)="load()">Save changes</button>
        <button ruButton variant="danger" size="sm" [loading]="loading()" (click)="load()">Remove</button>
      </sc-section>

      <sc-section title="Disabled">
        <button ruButton variant="primary" disabled>New</button>
        <button ruButton disabled>Cancel</button>
        <button ruButton variant="raised" disabled>Duplicate</button>
        <button ruButton variant="ghost" disabled>Skip</button>
        <button ruButton variant="danger" disabled="soft">Delete</button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <button
              ruButton
              [variant]="variant()"
              [size]="size()"
              [icon]="showIcon() ? plus : null"
              [loading]="tweakLoading()"
              [disabled]="tweakDisabled()"
            >
              Save changes
            </button>
          </div>
          <div class="controls">
            <ru-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'secondary')" aria-label="Variant">
              <button ruToggle="primary">Primary</button>
              <button ruToggle="secondary">Secondary</button>
              <button ruToggle="raised">Raised</button>
              <button ruToggle="ghost">Ghost</button>
              <button ruToggle="danger">Danger</button>
            </ru-segmented>
            <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
              <button ruToggle="sm">Sm</button>
              <button ruToggle="md">Md</button>
              <button ruToggle="lg">Lg</button>
            </ru-segmented>
            <ru-switch [(checked)]="showIcon">Icon</ru-switch>
            <ru-switch [(checked)]="tweakLoading">Loading</ru-switch>
            <ru-switch [(checked)]="tweakDisabled">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .surfaces { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; width: 100%; }
    .surface { display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: var(--r-card); }
    .tag { font-size: 12px; font-weight: 500; color: var(--fg-3); }
    .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
    .stage { display: flex; align-items: center; min-height: 44px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
  `,
})
export class ActButtonPage {
  protected readonly plus = ruPlus;
  protected readonly trash = ruTrash2;
  protected readonly upload = ruUpload;
  protected readonly arrow = ruArrowRight;
  protected readonly loading = signal(false);

  protected readonly variant = signal<RuButtonVariant>('secondary');
  protected readonly size = signal<RuButtonSize>('md');
  protected readonly showIcon = signal(false);
  protected readonly tweakLoading = signal(false);
  protected readonly tweakDisabled = signal(false);

  protected load(): void {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1800);
  }
}
