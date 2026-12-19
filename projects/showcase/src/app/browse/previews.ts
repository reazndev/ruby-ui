import { type PreviewEntry } from './preview';
import { CONTROLS_PREVIEWS } from './previews/registry-controls';
import { EXTRAS_PREVIEWS } from './previews/registry-extras';
import { STRUCTURE_PREVIEWS } from './previews/registry-structure';
import { SURFACES_PREVIEWS } from './previews/registry-surfaces';

const choice = () => import('./previews/choice-previews');
const field = () => import('./previews/field-previews');
const display = () => import('./previews/display-previews');
const overlay = () => import('./previews/overlay-previews');
const showpiece = () => import('./previews/showpiece-previews');
const pixel = () => import('./previews/pixel-previews');

/** Page paths map to lazy imports. Cards without a preview show their category icon. */
export const PREVIEWS: Record<string, PreviewEntry> = {
  'button': { load: () => import('./previews/button-preview').then((m) => m.ButtonPreview) },
  'split-button': { load: () => overlay().then((m) => m.SplitButtonPreview) },
  'switch': { load: () => import('./previews/switch-preview').then((m) => m.SwitchPreview) },
  'checkbox': { load: () => choice().then((m) => m.CheckboxPreview) },
  'segmented-control': { load: () => choice().then((m) => m.SegmentedPreview) },
  'toggle-group': { load: () => choice().then((m) => m.ToggleGroupPreview) },
  'slider': { load: () => choice().then((m) => m.SliderPreview) },
  'input': { load: () => field().then((m) => m.InputPreview) },
  'otp-input': { load: () => field().then((m) => m.OtpPreview) },
  'select': { load: () => field().then((m) => m.SelectPreview) },
  'calendar': { load: () => field().then((m) => m.CalendarPreview) },
  'menu': { load: () => overlay().then((m) => m.MenuPreview) },
  'tooltip': { load: () => overlay().then((m) => m.TooltipPreview) },
  'toast': { load: () => overlay().then((m) => m.ToastPreview) },
  'card': { load: () => display().then((m) => m.NotchCardPreview) },
  'tabs': { load: () => display().then((m) => m.JoinedTabsPreview) },
  'accordion': { load: () => display().then((m) => m.AccordionPreview) },
  'avatar': { load: () => display().then((m) => m.AvatarPreview) },
  'progress': { load: () => display().then((m) => m.ProgressPreview) },
  'sliding-number': { load: () => display().then((m) => m.SlidingNumberPreview) },
  'dither': { load: () => pixel().then((m) => m.DitherPreview) },
  'gradient': { load: () => pixel().then((m) => m.GradientPreview) },
  'ascii': { load: () => pixel().then((m) => m.AsciiPreview) },
  'command-menu': { load: () => pixel().then((m) => m.CommandMenuPreview) },
  'line-chart': { load: () => showpiece().then((m) => m.LineChartPreview) },
  'morphing-popover': { load: () => showpiece().then((m) => m.MorphPopoverPreview) },
  'prompt-composer': { load: () => showpiece().then((m) => m.ComposerPreview) },
  ...CONTROLS_PREVIEWS,
  ...STRUCTURE_PREVIEWS,
  ...SURFACES_PREVIEWS,
  ...EXTRAS_PREVIEWS,
};
