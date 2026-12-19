import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RubyTheme } from '@reazndev/ruby-ui';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyThemeToggle } from '@reazndev/ruby-ui/patterns';
import { SC_KIT } from '@showcase/kit/kit';

@Component({
  selector: 'sc-pat-theme-toggle-page',
  imports: [SC_KIT, RubyThemeToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Theme toggle"
      lede="Switch between light and dark mode."
    >
      <sc-section>
        <button rubyThemeToggle></button>
        <ruby-switch
          aria-label="Dark mode"
          [checked]="theme.mode() === 'dark'"
          (checkedChange)="theme.mode.set($event ? 'dark' : 'light')"
        />
      </sc-section>
    </sc-page>
  `,
})
export class PatThemeTogglePage {
  protected readonly theme = inject(RubyTheme);
}
