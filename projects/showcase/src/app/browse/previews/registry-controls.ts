import { PreviewEntry } from '../preview';

const foundation = () => import('./foundation-previews');
const action = () => import('./action-previews');

/** Live previews added in the second round for the controls page groups. One line per page path. */
export const CONTROLS_PREVIEWS: Record<string, PreviewEntry> = {
  colors: { load: () => foundation().then((m) => m.ColorsPreview) },
  layers: { load: () => foundation().then((m) => m.LayersPreview) },
  shape: { load: () => foundation().then((m) => m.ShapePreview) },
  interactions: { load: () => foundation().then((m) => m.InteractionsPreview) },
  'sliding-indicator': { load: () => foundation().then((m) => m.SlidingIndicatorPreview) },
  fuse: { load: () => foundation().then((m) => m.FusePreview) },
  motion: { load: () => foundation().then((m) => m.MotionPreview) },
  'ext-services': { load: () => foundation().then((m) => m.ServicesPreview) },
  icons: { load: () => foundation().then((m) => m.IconsPreview) },
  'act-icon-button': { load: () => action().then((m) => m.IconButtonPreview) },
  'act-button-group': { load: () => action().then((m) => m.ButtonGroupPreview) },
  'act-toggle-button': { load: () => action().then((m) => m.ToggleButtonPreview) },
  'act-copy-button': { load: () => action().then((m) => m.CopyButtonPreview) },
  'act-link': { load: () => action().then((m) => m.LinkPreview) },
  'act-toolbar': { load: () => action().then((m) => m.ToolbarPreview) },
  'act-action-bar': { load: () => action().then((m) => m.ActionBarPreview) },
  'act-hold-button': { load: () => action().then((m) => m.HoldButtonPreview) },
  'act-fab': { load: () => action().then((m) => m.FabPreview) },
};
