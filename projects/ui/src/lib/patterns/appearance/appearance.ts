import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, computed, effect, inject, input, signal, viewChildren } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RuSegmented } from '../../choice/segmented';
import { RuSlider } from '../../choice/slider';
import { RuToggle } from '../../choice/toggle';
import { RuContentSwap } from '../../effects/content-swap';
import { RuIndicator } from '../../foundations/indicator';
import { RU_SPEEDS, RuMotion } from '../../foundations/motion/motion';
import { RuShape } from '../../foundations/shape';
import { RuTheme, RuThemeMode } from '../../foundations/theme/theme';
import { RuIcon, RuIconData, ruMonitor, ruMoon, ruSun } from '../../icons';
import { RuSettingsRow, RuSettingsSection } from '../settings/settings';

/**
 * - `rows`: a settings section with one row per setting: segmented theme and speed.
 * - `compact`: a small raised panel for a menu or popover: icon theme switch that opens to show
 *   the picked label, and a stepped speed slider.
 * - `tiles`: theme previews drawn in their own theme, and a speed switch with a live preview.
 */
export type RuAppearanceLook = 'rows' | 'compact' | 'tiles';

interface ThemeOption {
  readonly mode: RuThemeMode;
  readonly label: string;
  readonly icon: RuIconData;
}

let nextId = 0;

const THEMES: readonly ThemeOption[] = [
  { mode: 'system', label: 'System', icon: ruMonitor },
  { mode: 'light', label: 'Light', icon: ruSun },
  { mode: 'dark', label: 'Dark', icon: ruMoon },
];

/**
 * Theme and motion speed controls, bound to `RuTheme` and `RuMotion`, so a change applies to the
 * whole app at once and is remembered.
 *
 *   <ru-appearance-settings look="compact" />
 */
@Component({
  selector: 'ru-appearance-settings',
  imports: [NgTemplateOutlet, RuSettingsSection, RuSettingsRow, RuSegmented, RuToggle, RuSlider, RuIcon, RuShape, RuIndicator, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-appearance', '[attr.data-look]': 'look()' },
  templateUrl: './appearance.html',
  styleUrl: './appearance.scss',
})
export class RuAppearanceSettings {
  readonly look = input<RuAppearanceLook>('rows');

  protected readonly theme = inject(RuTheme);
  protected readonly motion = inject(RuMotion);
  protected readonly themes = THEMES;
  protected readonly speeds = RU_SPEEDS;
  protected readonly speedName = computed(() => RU_SPEEDS[this.motion.speed()].name);
  private readonly tiles = viewChildren<ElementRef<HTMLElement>>('tile');
  /** The picked theme tile, for the sliding ring. */
  protected readonly pickedTile = computed(() => this.tiles()[THEMES.findIndex((t) => t.mode === this.theme.mode())]?.nativeElement ?? null);
  protected readonly name = `ru-appearance-${nextId++}`;
  /** Flips every beat so the preview dot shows the speed. */
  protected readonly beat = signal(false);

  constructor() {
    effect((onCleanup) => {
      if (this.look() !== 'tiles') return;
      const timer = setInterval(() => this.beat.update((b) => !b), 1400);
      onCleanup(() => clearInterval(timer));
    });
  }

  protected setSpeed(value: unknown): void {
    if (typeof value === 'number') this.motion.setSpeed(value);
  }
}
