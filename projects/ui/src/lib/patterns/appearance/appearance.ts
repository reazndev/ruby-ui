import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, computed, inject, input, viewChildren } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RubySegmented } from '../../choice/segmented';
import { RubySwitch } from '../../choice/switch';
import { RubyPreferences } from '../../foundations/theme/preferences';
import { RubySlider } from '../../choice/slider';
import { RubyToggle } from '../../choice/toggle';
import { RubyContentSwap } from '../../effects/content-swap';
import { RubyIndicator } from '../../foundations/indicator';
import { RubyInteractive } from '../../foundations/interactions';
import { RUBY_SPEEDS, RubyMotion } from '../../foundations/motion/motion';
import { RubyShape } from '../../foundations/shape';
import { RubyTheme, RubyThemeMode } from '../../foundations/theme/theme';
import { RubyIcon, RubyIconData, rubyMoon, rubySun } from '../../icons';
import { RubySurface } from '../../layout/surface';
import { RubyLabels, injectRubyLabels } from '../../services/labels';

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
  imports: [RubySwitch, NgTemplateOutlet, RubySurface, RubySegmented, RubyToggle, RubySlider, RubyIcon, RubyShape, RubyIndicator, RubyContentSwap, RubyInteractive],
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
  protected readonly speedText = (i: number) => this.speedNames[i] ?? String(i);
  protected readonly speedName = computed(() => this.speedText(this.motion.speed()));
  private readonly tiles = viewChildren<ElementRef<HTMLElement>>('tile');
  /** The picked theme tile, for the sliding ring. */
  protected readonly pickedTile = computed(() => this.tiles()[this.themes.findIndex((t) => t.mode === this.theme.mode())]?.nativeElement ?? null);
  protected readonly name = `ruby-appearance-${nextId++}`;

  protected setSpeed(value: unknown): void {
    if (typeof value === 'number') this.motion.setSpeed(value);
  }
}
