import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuButtonSize,
  RuSegmented,
  RuSwitch,
  RuToggle,
  RuToggleButton,
  ruBell,
  ruBellOff,
  ruBold,
  ruEye,
  ruEyeOff,
  ruItalic,
  ruUnderline,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-toggle-button-page',
  imports: [SC_KIT, RuToggleButton, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toggle button" lede="Off is a ghost; on rises into a +1 control cap.">
      <sc-section title="Icon only and with label">
        <button ruToggleButton iconOnly [icon]="bold" aria-label="Bold" [selected]="true"></button>
        <button ruToggleButton iconOnly [icon]="italic" aria-label="Italic"></button>
        <button ruToggleButton iconOnly [icon]="underline" aria-label="Underline"></button>
        <button ruToggleButton [icon]="bell" [iconOn]="bellOff">Mute</button>
      </sc-section>

      <sc-section title="Sizes and disabled">
        <button ruToggleButton size="sm" [icon]="eye" [iconOn]="eyeOff">Hide</button>
        <button ruToggleButton size="lg" [icon]="eye" [iconOn]="eyeOff" [selected]="true">Hide</button>
        <button ruToggleButton disabled [icon]="eye">Hide</button>
        <button ruToggleButton disabled [selected]="true" [icon]="eye">Hide</button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <button
              ruToggleButton
              [(selected)]="selected"
              [size]="size()"
              [iconOnly]="iconOnly()"
              [disabled]="disabled()"
              [icon]="bell"
              [iconOn]="bellOff"
              aria-label="Mute notifications"
            >
              @if (!iconOnly()) {
                Mute
              }
            </button>
          </div>
          <div class="controls">
            <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
              <button ruToggle="sm">Sm</button>
              <button ruToggle="md">Md</button>
              <button ruToggle="lg">Lg</button>
            </ru-segmented>
            <ru-switch [(checked)]="selected">Selected</ru-switch>
            <ru-switch [(checked)]="iconOnly">Icon only</ru-switch>
            <ru-switch [(checked)]="disabled">Disabled</ru-switch>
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
export class ActToggleButtonPage {
  protected readonly bold = ruBold;
  protected readonly italic = ruItalic;
  protected readonly underline = ruUnderline;
  protected readonly bell = ruBell;
  protected readonly bellOff = ruBellOff;
  protected readonly eye = ruEye;
  protected readonly eyeOff = ruEyeOff;

  protected readonly selected = signal(false);
  protected readonly size = signal<RuButtonSize>('md');
  protected readonly iconOnly = signal(false);
  protected readonly disabled = signal(false);
}
