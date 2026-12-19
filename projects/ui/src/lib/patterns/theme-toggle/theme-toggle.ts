import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';

import { RubyShape } from '../../foundations/shape/shape';
import { RubyTheme } from '../../foundations/theme/theme';
import { RubyIcon, rubyMoon, rubySun } from '../../icons';
import { injectRubyLabels } from '../../services/labels';

/**
 * One small −1 button that flips the app between light and dark, bound to `RubyTheme`. It shows the
 * theme in effect, and the sun and moon morph into each other on the spring. For a sidebar footer,
 * a toolbar or a site header, where a two-option switch is too wide.
 *
 *   <button rubyThemeToggle></button>
 */
@Component({
  selector: 'button[rubyThemeToggle]',
  exportAs: 'rubyThemeToggle',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RubyShape],
  host: {
    class: 'ruby-theme-toggle ruby-interactive',
    type: 'button',
    'data-layer': '-1',
    '[attr.aria-label]': 'labels.themeDark',
    '[attr.aria-pressed]': 'dark()',
    '(click)': 'toggle()',
  },
  template: `<ruby-icon
    [icon]="dark() ? moon : sun"
    morph="spring"
  />`,
  styleUrl: './theme-toggle.scss',
})
export class RubyThemeToggle {
  private readonly theme = inject(RubyTheme);
  protected readonly labels = injectRubyLabels();
  protected readonly dark = computed(() => this.theme.mode() === 'dark');
  protected readonly sun = rubySun;
  protected readonly moon = rubyMoon;

  toggle(): void {
    this.theme.mode.set(this.dark() ? 'light' : 'dark');
  }
}
