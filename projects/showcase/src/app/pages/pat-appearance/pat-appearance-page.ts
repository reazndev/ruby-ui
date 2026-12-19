import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  type RubyAppearanceLook,
  RubyAppearanceSettings,
  RubyThemeToggle,
} from '@reazndev/ruby-ui/patterns';
import { SC_KIT } from '@showcase/kit/kit';

@Component({
  selector: 'sc-pat-appearance-page',
  imports: [SC_KIT, RubyAppearanceSettings, RubyThemeToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Theme and motion"
      lede="Changes apply to the whole app at once."
    >
      <sc-versions>
        @for (v of looks; track v.look) {
          <sc-version
            [name]="v.look"
            [label]="v.label"
          >
            <ruby-appearance-settings [look]="v.look" />
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Theme toggle">
        <button rubyThemeToggle></button>
      </sc-section>
    </sc-page>
  `,
})
export class PatAppearancePage {
  protected readonly looks: Array<{ look: RubyAppearanceLook; label: string }> = [
    { look: 'tiles', label: 'Preview tiles, default' },
    { look: 'compact', label: 'Compact panel' },
  ];
}
