import { RUBY_SPEEDS, RubyMotion, RubyTheme, RubyThemeMode } from '@reazndev/ruby-ui';
import {
  rubyCalendar,
  rubyDownload,
  rubyInbox,
  rubyKey,
  rubyMoon,
  rubyPalette,
  rubySettings,
  rubySun,
  rubyTimer,
} from '@reazndev/ruby-ui/icons';
import { RubyCommand } from '@reazndev/ruby-ui/patterns';

export interface Key {
  readonly id: number;
  readonly name: string;
  readonly model: string;
  readonly status: 'active' | 'idle' | 'paused';
  readonly sessions: number;
  readonly tokens: number;
  readonly cost: number;
}

/** Usage per key over seven days; longer ranges scale it. */
export const KEYS: readonly Key[] = [
  { id: 1, name: 'production', model: 'opus 5.5', status: 'active', sessions: 312, tokens: 2_210_900, cost: 41.07 },
  { id: 2, name: 'staging', model: 'sonnet 5.5', status: 'active', sessions: 148, tokens: 1_483_200, cost: 18.42 },
  { id: 3, name: 'ci-review', model: 'haiku 5.5', status: 'idle', sessions: 96, tokens: 642_800, cost: 3.19 },
  { id: 4, name: 'support-bot', model: 'sonnet 5.5', status: 'active', sessions: 221, tokens: 712_050, cost: 6.88 },
  { id: 5, name: 'nightly-evals', model: 'fable 5.2', status: 'paused', sessions: 14, tokens: 401_300, cost: 9.4 },
  { id: 6, name: 'docs-search', model: 'haiku 5.5', status: 'idle', sessions: 58, tokens: 94_100, cost: 0.62 },
];

export type ExRange = '7d' | '30d' | '90d';

export const EX_RANGES: readonly { id: ExRange; label: string; scale: number; trend: number; days: readonly number[] }[] = [
  { id: '7d', label: '7 days', scale: 1, trend: 0.124, days: [14, 22, 18, 26, 31, 12, 9] },
  {
    id: '30d',
    label: '30 days',
    scale: 4.1,
    trend: 0.082,
    days: [12, 18, 9, 22, 30, 26, 14, 8, 19, 24, 28, 31, 20, 17, 11, 25, 27, 21, 16, 29, 33, 23, 18, 26, 30, 22, 18, 14, 24, 28],
  },
  {
    id: '90d',
    label: '90 days',
    scale: 11.8,
    trend: -0.041,
    days: [30, 22, 18, 14, 10, 12, 16, 21, 27, 32, 29, 24, 19, 15, 13, 18, 23, 28, 31, 26, 20, 17, 14, 12, 19, 24, 27, 22, 18, 21],
  },
];

/** The dashboard's commands: its actions, the demo app's pages and the appearance settings. */
export function exCommands(
  theme: RubyTheme,
  motion: RubyMotion,
  run: { newKey: () => void; exportCsv: () => void; range: (r: ExRange) => void; go: (path: string) => void },
): RubyCommand[] {
  const themes: [RubyThemeMode, string, typeof rubySun][] = [
    ['light', 'Light', rubySun],
    ['dark', 'Dark', rubyMoon],
  ];
  return [
    { id: 'new-key', label: 'New key', icon: rubyKey, group: 'Actions', keywords: ['create', 'api'], run: run.newKey },
    { id: 'export', label: 'Export CSV', icon: rubyDownload, group: 'Actions', run: run.exportCsv },
    {
      id: 'range',
      label: 'Change range',
      icon: rubyCalendar,
      group: 'Actions',
      placeholder: 'Pick a range',
      children: EX_RANGES.map((r) => ({ id: `range-${r.id}`, label: r.label, run: () => run.range(r.id) })),
    },
    { id: 'go-inbox', label: 'Inbox', icon: rubyInbox, group: 'Go to', hint: '3', run: () => run.go('/inbox') },
    { id: 'go-settings', label: 'Settings', icon: rubySettings, group: 'Go to', run: () => run.go('/settings') },
    {
      id: 'theme',
      label: 'Change theme',
      icon: rubyPalette,
      group: 'Preferences',
      keywords: ['dark', 'light', 'appearance'],
      placeholder: 'Pick a theme',
      children: themes.map(([mode, label, icon]) => ({ id: `theme-${mode}`, label, icon, run: () => theme.mode.set(mode) })),
    },
    {
      id: 'speed',
      label: 'Motion speed',
      icon: rubyTimer,
      group: 'Preferences',
      keywords: ['animation', 'reduce'],
      placeholder: 'Pick a speed',
      children: RUBY_SPEEDS.map((s, i) => ({ id: `speed-${i}`, label: s.name, hint: `×${s.factor}`, run: () => motion.setSpeed(i) })),
    },
  ];
}
