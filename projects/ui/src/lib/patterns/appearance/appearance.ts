import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  inject,
  input,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';

import { RubySegmented } from '../../choice/segmented';
import { RubySlider } from '../../choice/slider';
import { RubySwitch } from '../../choice/switch';
import { RubyToggle } from '../../choice/toggle';
import { RubyContentSwap } from '../../effects/content-swap';
import { type RubyLabels } from '../../foundations/config/labels';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { RubyInteractive } from '../../foundations/interactions/interactive';
import { RUBY_SPEEDS, RubyMotion } from '../../foundations/motion/motion';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyPreferences } from '../../foundations/theme/preferences';
import { RubyTheme, type RubyThemeMode } from '../../foundations/theme/theme';
import { RubyIcon, type RubyIconData, rubyMoon, rubySun } from '../../icons';
import { RubySurface } from '../../layout/surface';
import { injectRubyLabels } from '../../services/labels';

/**
 * - `tiles`: theme previews drawn in their own theme, and a speed switch.
 * - `compact`: a small −1 panel for a menu or popover: an icon theme switch and a speed slider.
 */
export type RubyAppearanceLook = 'tiles' | 'compact';

interface ThemeOption {
  readonly mode: RubyThemeMode;
  readonly label: string;
  readonly icon: RubyIconData;
}

let nextId = 0;

const themeOptions = (labels: RubyLabels): readonly ThemeOption[] => [
  { mode: 'light', label: labels.themeLight, icon: rubySun },
  { mode: 'dark', label: labels.themeDark, icon: rubyMoon },
];

/**
 * Theme and motion speed controls, bound to `RubyTheme` and `RubyMotion`, so a change applies to the
 * whole app at once and is remembered.
 *
 *   <ruby-appearance-settings look="compact" />
 */
@Component({
  selector: 'ruby-appearance-settings',
  imports: [
    RubySwitch,
    NgTemplateOutlet,
    RubySurface,
    RubySegmented,
    RubyToggle,
    RubySlider,
    RubyIcon,
    RubyShape,
    RubyIndicator,
    RubyContentSwap,
    RubyInteractive,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-appearance', '[attr.data-look]': 'look()' },
  templateUrl: './appearance.html',
  styleUrl: './appearance.scss',
})
export class RubyAppearanceSettings {
  readonly look = input<RubyAppearanceLook>('tiles');

  protected readonly preferences = inject(RubyPreferences);
  protected readonly theme = inject(RubyTheme);
  protected readonly motion = inject(RubyMotion);
  protected readonly labels = injectRubyLabels();
  protected readonly themes = themeOptions(this.labels);
  protected readonly speedNames = RUBY_SPEEDS.map((s) => this.labels[`speed${s.name}`]);
  protected readonly speedName = computed(() => this.speedText(this.motion.speed()));
  private readonly tiles = viewChildren<ElementRef<HTMLElement>>('tile');
  /** The picked theme tile, for the sliding ring. */
  protected readonly pickedTile = computed(
    () =>
      this.tiles()[this.themes.findIndex((t) => t.mode === this.theme.mode())]?.nativeElement ??
      null,
  );
  protected readonly name = `ruby-appearance-${nextId++}`;

  protected readonly speedText = (i: number): string => this.speedNames[i] ?? String(i);

  protected setSpeed(value: unknown): void {
    if (typeof value === 'number') {
      this.motion.setSpeed(value);
    }
  }
}
