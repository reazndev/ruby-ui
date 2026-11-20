import { PreviewEntry } from '../preview';

const foundation = () => import('./foundation-previews');
const action = () => import('./action-previews');
const form = () => import('./form-previews');
const picker = () => import('./picker-previews');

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
  'sig-caret': { load: () => form().then((m) => m.CaretPreview) },
  'choice-radio': { load: () => form().then((m) => m.RadioPreview) },
  'choice-rating': { load: () => form().then((m) => m.RatingPreview) },
  'field-form-field': { load: () => form().then((m) => m.FormFieldPreview) },
  'field-textarea': { load: () => form().then((m) => m.TextareaPreview) },
  'field-search': { load: () => form().then((m) => m.SearchPreview) },
  'field-password': { load: () => form().then((m) => m.PasswordPreview) },
  'field-number': { load: () => form().then((m) => m.NumberPreview) },
  'field-upload': { load: () => form().then((m) => m.UploadPreview) },
  'field-fieldset': { load: () => form().then((m) => m.FieldsetPreview) },
  'field-kbd': { load: () => form().then((m) => m.KbdPreview) },
  'sig-amount': { load: () => form().then((m) => m.AmountPreview) },
  'ext-tag-input': { load: () => form().then((m) => m.TagInputPreview) },
  'pick-listbox': { load: () => picker().then((m) => m.ListboxPreview) },
  'pick-combobox': { load: () => picker().then((m) => m.ComboboxPreview) },
  'pick-multi-select': { load: () => picker().then((m) => m.MultiSelectPreview) },
  'pick-date-picker': { load: () => picker().then((m) => m.DatePickerPreview), size: 'wide' },
  'pick-date-range': { load: () => picker().then((m) => m.DateRangePreview), size: 'wide' },
  'pick-time-field': { load: () => picker().then((m) => m.TimeFieldPreview) },
  'pick-color': { load: () => picker().then((m) => m.ColorPreview), size: 'wide' },
};
