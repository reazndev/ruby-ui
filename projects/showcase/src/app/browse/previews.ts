import { PreviewEntry } from './preview';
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
  'act-button': { load: () => import('./previews/button-preview').then((m) => m.ButtonPreview) },
  'act-split-button': { load: () => overlay().then((m) => m.SplitButtonPreview) },
  'choice-switch': { load: () => import('./previews/switch-preview').then((m) => m.SwitchPreview) },
  'choice-checkbox': { load: () => choice().then((m) => m.CheckboxPreview) },
  'choice-segmented': { load: () => choice().then((m) => m.SegmentedPreview) },
  'choice-toggle-group': { load: () => choice().then((m) => m.ToggleGroupPreview) },
  'choice-slider': { load: () => choice().then((m) => m.SliderPreview) },
  'field-input': { load: () => field().then((m) => m.InputPreview) },
  'field-otp': { load: () => field().then((m) => m.OtpPreview) },
  'pick-select': { load: () => field().then((m) => m.SelectPreview) },
  'pick-calendar': { load: () => field().then((m) => m.CalendarPreview) },
  'ovl-menu': { load: () => overlay().then((m) => m.MenuPreview) },
  'ovl-tooltip': { load: () => overlay().then((m) => m.TooltipPreview) },
  'fb-toast': { load: () => overlay().then((m) => m.ToastPreview) },
  'lay-card': { load: () => display().then((m) => m.NotchCardPreview) },
  'nav-tabs': { load: () => display().then((m) => m.JoinedTabsPreview) },
  'disp-accordion': { load: () => display().then((m) => m.AccordionPreview) },
  'disp-avatar': { load: () => display().then((m) => m.AvatarPreview) },
  'disp-progress': { load: () => display().then((m) => m.ProgressPreview) },
  'fx-sliding-number': { load: () => display().then((m) => m.SlidingNumberPreview) },
  'pixel-dither': { load: () => pixel().then((m) => m.DitherPreview) },
  'pixel-gradient': { load: () => pixel().then((m) => m.GradientPreview) },
  'pixel-ascii': { load: () => pixel().then((m) => m.AsciiPreview) },
  'pat-command-menu': { load: () => pixel().then((m) => m.CommandMenuPreview) },
  'chart-line': { load: () => showpiece().then((m) => m.LineChartPreview) },
  'show-morph-popover': { load: () => showpiece().then((m) => m.MorphPopoverPreview) },
  'ai-composer': { load: () => showpiece().then((m) => m.ComposerPreview) },
  ...CONTROLS_PREVIEWS,
  ...STRUCTURE_PREVIEWS,
  ...SURFACES_PREVIEWS,
  ...EXTRAS_PREVIEWS,
};
