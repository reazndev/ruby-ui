import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, computed, inject, input, viewChildren } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RuSegmented } from '../../choice/segmented';
import { RuSlider } from '../../choice/slider';
import { RuToggle } from '../../choice/toggle';
import { RuContentSwap } from '../../effects/content-swap';
import { RuIndicator } from '../../foundations/indicator';
import { RuInteractive } from '../../foundations/interactions';
import { RU_SPEEDS, RuMotion } from '../../foundations/motion/motion';
import { RuShape } from '../../foundations/shape';
import { RuTheme, RuThemeMode } from '../../foundations/theme/theme';
import { RuIcon, RuIconData, ruMonitor, ruMoon, ruSun } from '../../icons';
import { RuSurface } from '../../layout/surface';

/**
 * - `tiles`: theme previews drawn in their own theme, and a speed switch.
 * - `compact`: a small −1 panel for a menu or popover: an icon theme switch and a speed slider.
 */
export type RuAppearanceLook = 'tiles' | 'compact';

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
  imports: [NgTemplateOutlet, RuSurface, RuSegmented, RuToggle, RuSlider, RuIcon, RuShape, RuIndicator, RuContentSwap, RuInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-appearance', '[attr.data-look]': 'look()' },
  templateUrl: './appearance.html',
  styleUrl: './appearance.scss',
})
export class RuAppearanceSettings {
  readonly look = input<RuAppearanceLook>('tiles');

  protected readonly theme = inject(RuTheme);
  protected readonly motion = inject(RuMotion);
  protected readonly themes = THEMES;
  protected readonly speeds = RU_SPEEDS;
  protected readonly speedText = (i: number) => RU_SPEEDS[i]?.name ?? String(i);
  protected readonly speedName = computed(() => this.speedText(this.motion.speed()));
  private readonly tiles = viewChildren<ElementRef<HTMLElement>>('tile');
  /** The picked theme tile, for the sliding ring. */
  protected readonly pickedTile = computed(() => this.tiles()[THEMES.findIndex((t) => t.mode === this.theme.mode())]?.nativeElement ?? null);
  protected readonly name = `ru-appearance-${nextId++}`;

  protected setSpeed(value: unknown): void {
    if (typeof value === 'number') this.motion.setSpeed(value);
  }
}
