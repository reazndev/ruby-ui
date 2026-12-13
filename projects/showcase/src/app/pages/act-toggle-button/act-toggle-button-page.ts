import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButtonSize, RubyToggleButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import {
  rubyBell,
  rubyBellOff,
  rubyBold,
  rubyEye,
  rubyEyeOff,
  rubyItalic,
  rubyUnderline,
} from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-toggle-button-page',
  imports: [SC_KIT, RubyToggleButton, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toggle button" lede="Off is a ghost; on rises into a +1 control cap.">
      <sc-section title="Icon only and with label">
        <button rubyToggleButton iconOnly [icon]="bold" aria-label="Bold" [selected]="true"></button>
        <button rubyToggleButton iconOnly [icon]="italic" aria-label="Italic"></button>
        <button rubyToggleButton iconOnly [icon]="underline" aria-label="Underline"></button>
        <button rubyToggleButton [icon]="bell" [iconOn]="bellOff">Mute</button>
      </sc-section>

      <sc-section title="Sizes and disabled">
        <button rubyToggleButton size="sm" [icon]="eye" [iconOn]="eyeOff">Hide</button>
        <button rubyToggleButton size="lg" [icon]="eye" [iconOn]="eyeOff" [selected]="true">Hide</button>
        <button rubyToggleButton disabled [icon]="eye">Hide</button>
        <button rubyToggleButton disabled [selected]="true" [icon]="eye">Hide</button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
            <button rubyToggle="sm">Sm</button>
            <button rubyToggle="md">Md</button>
            <button rubyToggle="lg">Lg</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="selected">Selected</ruby-switch>
          <ruby-switch [(checked)]="iconOnly">Icon only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            <button
              rubyToggleButton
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
  protected readonly bold = rubyBold;
  protected readonly italic = rubyItalic;
  protected readonly underline = rubyUnderline;
  protected readonly bell = rubyBell;
  protected readonly bellOff = rubyBellOff;
  protected readonly eye = rubyEye;
  protected readonly eyeOff = rubyEyeOff;

  protected readonly selected = signal(false);
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly iconOnly = signal(false);
  protected readonly disabled = signal(false);
}
