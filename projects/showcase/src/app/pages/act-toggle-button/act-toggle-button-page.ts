import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type RubyButtonSize, RubyToggleButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  rubyBell,
  rubyBellOff,
  rubyBold,
  rubyEye,
  rubyEyeOff,
  rubyItalic,
  rubyUnderline,
} from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-act-toggle-button-page',
  imports: [SC_KIT, RubyToggleButton, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Toggle button"
      lede="Off is a ghost; on rises into a +1 control cap."
    >
      <sc-section title="Icon only and with label">
        <button
          rubyToggleButton
          iconOnly
          [icon]="bold"
          aria-label="Bold"
          [selected]="true"
        ></button>
        <button
          rubyToggleButton
          iconOnly
          [icon]="italic"
          aria-label="Italic"
        ></button>
        <button
          rubyToggleButton
          iconOnly
          [icon]="underline"
          aria-label="Underline"
        ></button>
        <button
          rubyToggleButton
          [icon]="bell"
          [iconOn]="bellOff"
          >Mute</button
        >
      </sc-section>

      <sc-section title="Sizes and disabled">
        <ng-container *rubyLazy>
          <button
            rubyToggleButton
            size="sm"
            [icon]="eye"
            [iconOn]="eyeOff"
            >Hide</button
          >
          <button
            rubyToggleButton
            size="lg"
            [icon]="eye"
            [iconOn]="eyeOff"
            [selected]="true"
            >Hide</button
          >
          <button
            rubyToggleButton
            disabled
            [icon]="eye"
            >Hide</button
          >
          <button
            rubyToggleButton
            disabled
            [selected]="true"
            [icon]="eye"
            >Hide</button
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          selected: selected(),
          size: size(),
          iconOnly: iconOnly(),
          disabled: disabled(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Size
            <ruby-select
              [options]="sizeOptions"
              [value]="size()"
              (valueChange)="size.set($event ?? 'md')"
              aria-label="Size"
          /></label>
          <ruby-switch [(checked)]="selected">Selected</ruby-switch>
          <ruby-switch [(checked)]="iconOnly">Icon only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <button
            rubyToggleButton
            [(selected)]="selected"
            [size]="size()"
            [iconOnly]="iconOnly()"
            [disabled]="disabled()"
            [icon]="bell"
            [iconOn]="bellOff"
            aria-label="Mute notifications"
            >Mute</button
          >
        </ng-container>
      </sc-section>
    </sc-page>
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
  protected readonly sizeOptions = pickOptions<RubyButtonSize>(['sm', 'md', 'lg']);
}
