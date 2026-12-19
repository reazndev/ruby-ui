import { type PreviewEntry } from '@showcase/browse/preview';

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
  'services': { load: () => foundation().then((m) => m.ServicesPreview) },
  icons: { load: () => foundation().then((m) => m.IconsPreview) },
  'icon-button': { load: () => action().then((m) => m.IconButtonPreview) },
  'button-group': { load: () => action().then((m) => m.ButtonGroupPreview) },
  'toggle-button': { load: () => action().then((m) => m.ToggleButtonPreview) },
  'copy-button': { load: () => action().then((m) => m.CopyButtonPreview) },
  'link': { load: () => action().then((m) => m.LinkPreview) },
  'toolbar': { load: () => action().then((m) => m.ToolbarPreview) },
  'hold-button': { load: () => action().then((m) => m.HoldButtonPreview) },
  'floating-action-button': { load: () => action().then((m) => m.FabPreview) },
  'smooth-caret': { load: () => form().then((m) => m.CaretPreview) },
  'radio-group': { load: () => form().then((m) => m.RadioPreview) },
  'rating': { load: () => form().then((m) => m.RatingPreview) },
  'form-field': { load: () => form().then((m) => m.FormFieldPreview) },
  'textarea': { load: () => form().then((m) => m.TextareaPreview) },
  'search-field': { load: () => form().then((m) => m.SearchPreview) },
  'password-field': { load: () => form().then((m) => m.PasswordPreview) },
  'number-field': { load: () => form().then((m) => m.NumberPreview) },
  'file-upload': { load: () => form().then((m) => m.UploadPreview) },
  'fieldset': { load: () => form().then((m) => m.FieldsetPreview) },
  'kbd': { load: () => form().then((m) => m.KbdPreview) },
  'currency-conversion': { load: () => form().then((m) => m.AmountPreview) },
  'tag-input': { load: () => form().then((m) => m.TagInputPreview) },
  'listbox': { load: () => picker().then((m) => m.ListboxPreview) },
  'autocomplete': { load: () => picker().then((m) => m.AutocompletePreview) },
  'combobox': { load: () => picker().then((m) => m.ComboboxPreview) },
  'multi-select': { load: () => picker().then((m) => m.MultiSelectPreview) },
  'date-picker': { load: () => picker().then((m) => m.DatePickerPreview) },
  'date-range-picker': { load: () => picker().then((m) => m.DateRangePreview) },
  'time-field': { load: () => picker().then((m) => m.TimeFieldPreview) },
  'color-picker': { load: () => picker().then((m) => m.ColorPreview) },
};
