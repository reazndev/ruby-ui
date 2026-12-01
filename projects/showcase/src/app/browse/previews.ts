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
const fresh = () => import('./previews/new-component-previews');

/**
 * Live previews for the browse grid, by page path (see pages/registry.ts). Pages without an entry
 * get a still card. To add one: write a component in previews/ that calls `previewLoop`, then add
 * a line here. Keep previews on default inputs; each file loads lazily with its first card.
 */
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
  'nav-tabs': { load: () => display().then((m) => m.TabsPreview) },
  'nav-joined-tabs': { load: () => display().then((m) => m.JoinedTabsPreview) },
  'disp-accordion': { load: () => display().then((m) => m.AccordionPreview) },
  'disp-avatar': { load: () => display().then((m) => m.AvatarPreview) },
  'disp-progress': { load: () => display().then((m) => m.ProgressPreview) },
  'fx-sliding-number': { load: () => display().then((m) => m.SlidingNumberPreview) },
  'lay-notch-card': { load: () => display().then((m) => m.NotchCardPreview) },
  'dot-matrix': { load: () => pixel().then((m) => m.DotMatrixPreview) },
  'dot-loaders': { load: () => pixel().then((m) => m.DotLoaderPreview) },
  'pixel-dither': { load: () => pixel().then((m) => m.DitherPreview), size: 'wide' },
  'pixel-ascii': { load: () => pixel().then((m) => m.AsciiPreview), size: 'wide' },
  'pat-command-menu': { load: () => pixel().then((m) => m.CommandMenuPreview) },
  'chart-line': { load: () => showpiece().then((m) => m.LineChartPreview), size: 'wide' },
  'show-island': { load: () => showpiece().then((m) => m.IslandPreview), size: 'wide' },
  'show-morph-popover': { load: () => showpiece().then((m) => m.MorphPopoverPreview), size: 'wide' },
  'ai-composer': { load: () => showpiece().then((m) => m.ComposerPreview), size: 'wide' },
  'ovl-menubar': { load: () => fresh().then((m) => m.MenubarPreview) },
  'disp-indicator': { load: () => fresh().then((m) => m.IndicatorPreview) },
  'disp-tag-group': { load: () => fresh().then((m) => m.TagGroupPreview) },
  'disp-countdown': { load: () => fresh().then((m) => m.CountdownPreview) },
  'disp-prose': { load: () => fresh().then((m) => m.ProsePreview) },
  'pick-autocomplete': { load: () => fresh().then((m) => m.AutocompletePreview) },
  'ai-citation': { load: () => fresh().then((m) => m.CitationPreview) },
  'ai-scroller': { load: () => fresh().then((m) => m.ScrollerPreview) },
  ...CONTROLS_PREVIEWS,
  ...STRUCTURE_PREVIEWS,
  ...SURFACES_PREVIEWS,
  ...EXTRAS_PREVIEWS,
};
