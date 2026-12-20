import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubySwitch, RubyToggle, RubyToggleGroup } from '@reazndev/ruby-ui/choice';
import {
  rubyAlignCenter,
  rubyAlignLeft,
  rubyAlignRight,
  rubyBold,
  rubyCode,
  RubyIcon,
  rubyItalic,
  rubyUnderline,
} from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '@showcase/kit/kit';
import { ScReadout } from '@showcase/pages/choice-shared/readout';

@Component({
  selector: 'sc-choice-toggle-group-page',
  imports: [
    SC_KIT,
    RubyToggleGroup,
    RubyToggle,
    RubyIcon,
    RubySwitch,
    ReactiveFormsModule,
    ScReadout,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Toggle group"
      lede="Pick several; picked neighbours fuse into one pill that stretches and splits."
    >
      <sc-section title="Icons">
        <ruby-toggle-group
          [value]="['bold', 'italic']"
          aria-label="Format"
        >
          @for (m of marks; track m.value) {
            <button
              [rubyToggle]="m.value"
              [attr.aria-label]="m.label"
              ><ruby-icon [icon]="m.icon"
            /></button>
          }
        </ruby-toggle-group>
      </sc-section>

      <sc-section title="Text">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-toggle-group
              [(value)]="picked"
              aria-label="Days"
            >
              @for (d of days; track d) {
                <button [rubyToggle]="d.toLowerCase()">{{ d }}</button>
              }
            </ruby-toggle-group>
            <sc-readout [value]="picked()" />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-toggle-group
              [value]="['bold']"
              aria-label="Format"
            >
              @for (m of marks; track m.value) {
                <button
                  [rubyToggle]="m.value"
                  [attr.aria-label]="m.label"
                  [disabled]="m.value === 'code'"
                  ><ruby-icon [icon]="m.icon"
                /></button>
              }
            </ruby-toggle-group>
            <ruby-toggle-group
              [value]="['tue', 'wed']"
              disabled
              aria-label="Days"
            >
              @for (d of days; track d) {
                <button [rubyToggle]="d.toLowerCase()">{{ d }}</button>
              }
            </ruby-toggle-group>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Form control">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-toggle-group
              [formControl]="align"
              aria-label="Align"
            >
              @for (a of aligns; track a.value) {
                <button
                  [rubyToggle]="a.value"
                  [attr.aria-label]="a.value"
                  ><ruby-icon [icon]="a.icon"
                /></button>
              }
            </ruby-toggle-group>
            <sc-readout [value]="value()" />
          </div>
        </ng-container>
      </sc-section>
      <sc-section
        title="Playground"
        [values]="{ readonly: readonly(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-toggle-group
            [value]="['tue', 'wed']"
            [readonly]="readonly()"
            [disabled]="disabled()"
            aria-label="Days"
          >
            @for (d of days; track d) {
              <button [rubyToggle]="d.toLowerCase()">{{ d }}</button>
            }
          </ruby-toggle-group>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceToggleGroupPage {
  protected readonly marks = [
    { value: 'bold', label: 'Bold', icon: rubyBold },
    { value: 'italic', label: 'Italic', icon: rubyItalic },
    { value: 'underline', label: 'Underline', icon: rubyUnderline },
    { value: 'code', label: 'Code', icon: rubyCode },
  ];
  protected readonly days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  protected readonly picked = signal(['mon', 'wed', 'thu']);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  protected readonly aligns = [
    { value: 'left', icon: rubyAlignLeft },
    { value: 'center', icon: rubyAlignCenter },
    { value: 'right', icon: rubyAlignRight },
  ];

  protected readonly align = new FormControl(['left']);
  protected readonly value = toSignal(this.align.valueChanges, { initialValue: this.align.value });
}
