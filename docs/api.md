# API reference

Every public component, directive and pipe in `@ruby/ui`, grouped like `components-v1.md`.
Generated from the `input()`, `model()` and `output()` declarations in `projects/ui/src/lib` on
2026-11-20, after the night run. Import everything from `@ruby/ui`.

```ts
import { RuButton, RuIcon, ruCheck } from '@ruby/ui';
```

## How to read the tables

| Mark | Meaning |
| --- | --- |
| `name: type = default` | An input. `required` means `input.required()`. |
| `[(name)]` | A model: bind it two-way, or listen to `(nameChange)`. |
| `(name): T` | An output and its payload. |
| from primitive | Inputs and outputs forwarded from an ng-primitives or CDK host directive, under the name shown. |
| ★ | Exists to switch between the competing showcase versions. Pick a version at `/picks`, then remove the input and keep the picked value. A few ★ inputs may be worth keeping as real options (for example sparkline `line` or `bars`); decide per component. |

Inputs named `look` always switch versions. Inputs named `variant` switch versions unless they set
a real kind, such as button `primary` or `danger`. Inputs with a `ru` alias are directive inputs:
`[ruTooltip]="'Save'"` sets the tooltip's `label`.

### Versions set by a class

Three components switch versions with a class on any ancestor instead of an input:

| Component | Version A | Version B | Version C |
| --- | --- | --- | --- |
| Button, icon button | default gradient cap | `.ru-look-pillow` | `.ru-look-tint` |
| Link | default drawn underline | `.ru-link-fade` | `.ru-link-nudge` |
| Toggle button | default ghost to raised | `.ru-toggle-tint` | `.ru-toggle-sink` |
| Copy button | default icon morph | label swap through `copied()` | `.ru-copy-flash` |

Delete the losing classes from `actions/looks.scss`, `link.scss`, `toggle-button.scss` and
`copy-button.scss` after the pick.

## Foundations

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Shape | `[ruShape]` as ruShape | `ruShape: ShapeKind \| string \| null \| undefined = ''`<br>`ruShapeTarget: ElementInput = null`<br>`ruShapeTargets: readonly ElementInput[] = []` | `<div ruShape ruLayer="1">…</div>` |
| Layer | `[ruLayer]` | `ruLayer: RuLayerLevel = required`<br>`ruPaint: 'surface' \| 'control' \| 'primary' = 'surface'` | `<div ruShape ruLayer="1">card</div>` |
| Interactive | `[ruInteractive]` | `ruInteractiveDisabled: boolean = false` | `<div ruInteractive ruLayer="1">…</div>` |
| Hover zone | `[ruHoverZone]` as ruHoverZone | `ruHoverZone: string = required`<br>`(ruHoverZoneChange): HTMLElement \| null` | `<div ruHoverZone="button" (ruHoverZoneChange)="tip($event)">…</div>` |
| Sliding indicator | `[ruIndicator]` as ruIndicator | `ruIndicator: HTMLElement \| ElementRef<HTMLElement> \| null \| undefined = null` | `<span class="thumb" [ruIndicator]="active()" ruShape ruLayer="1"></span>` |
| Icon | `ru-icon` | `icon: RuIconData = required`<br>`morph ★: 'ease' \| 'spring' \| 'stagger' \| 'draw' = 'ease'`<br>`badge: boolean = false` | `<ru-icon [icon]="ruCheck" />` |
| Icon state | `ru-icon-state` | `icon: RuIconData = required`<br>`state: 'idle' \| 'busy' \| 'done' \| 'error' = 'idle'`<br>`morph: 'ease' \| 'spring' \| 'stagger' \| 'draw' = 'stagger'`<br>`reaction: 'spin' \| 'ring' \| 'pop' \| 'fly' \| 'shake' = –` | `<ru-icon-state [icon]="ruCopy" [state]="copied() ? 'done' : 'idle'" />` |
| Kbd | `ru-kbd` | `keys: string = required`<br>`variant ★: 'split' \| 'joined' \| 'cap' = 'split'`<br>`platform: 'auto' \| 'apple' \| 'other' = 'auto'` | `<ru-kbd keys="mod+k" />` |
| Hotkey | `[ruHotkey]` as ruHotkey<br>`[ruHotkeyScope]` | **RuHotkey**<br>`ruHotkey: string = required`<br>`ruHotkeyIn: string = RU_GLOBAL_SCOPE`<br>**RuHotkeyScope**<br>`ruHotkeyScope: string = required`<br>`ruHotkeyScopeModal: boolean = true` | `<button ruButton ruHotkey="mod+enter">Send</button>` |

## Actions

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Button | `button[ruButton], a[ruButton]` as ruButton | `variant: 'primary' \| 'secondary' \| 'ghost' \| 'danger' = 'secondary'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`type: 'button' \| 'submit' \| 'reset' = 'button'`<br>`icon: RuIconData \| null = null`<br>`iconEnd: RuIconData \| null = null`<br>from primitive: disabled, loading | `<button ruButton variant="primary" [loading]="saving()">Save</button>` |
| Icon button | `button[ruIconButton], a[ruIconButton]` as ruIconButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`type: 'button' \| 'submit' \| 'reset' = 'button'`<br>`variant: 'primary' \| 'secondary' \| 'ghost' \| 'danger' = 'ghost'`<br>`icon: RuIconData = required`<br>`aria-label: string = required`<br>`round: boolean = false`<br>from primitive: disabled, loading | `<button ruIconButton [icon]="ruCopy" aria-label="Copy link"></button>` |
| Split button | `ru-split-button` | `variant: 'primary' \| 'secondary' = 'primary'`<br>`seam ★: 'line' \| 'pinch' = 'line'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`disabled: boolean = false`<br>`menu: NgpOverlayContent<unknown> = required`<br>`menuLabel: string = 'More options'`<br>`(action): void` | `<ru-split-button variant="primary" [menu]="more" (action)="deploy()">Deploy</ru-split-button>` |
| Button group | `ru-button-group` | `variant: 'primary' \| 'secondary' = 'secondary'`<br>`seam ★: 'line' \| 'pinch' = 'line'` | `<ru-button-group aria-label="Alignment">` |
| Toggle button | `button[ruToggleButton]` as ruToggleButton | `icon: RuIconData \| null = null`<br>`iconOn: RuIconData \| null = null`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`iconOnly: boolean = false`<br>from primitive: selected, disabled<br>outputs from primitive: (selectedChange) | `<button ruToggleButton [(selected)]="bold" [icon]="ruBold" aria-label="Bold"></button>` |
| Copy button | `button[ruCopyButton]` as ruCopyButton | `value: string = required`<br>`variant: Extract<RuButtonVariant, 'ghost' \| 'secondary'> = 'ghost'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`announce: string = 'Copied'`<br>`(copiedChange): boolean`<br>from primitive: disabled | `<button ruCopyButton [value]="url" aria-label="Copy link"></button>` |
| Action bar | `ru-action-bar` | `mode ★: 'tip' \| 'pill' \| 'label' = 'tip'` | `<ru-action-bar aria-label="Message">` |
| Toolbar | `ru-toolbar`<br>`[ruToolbarItem]`<br>`ru-toolbar-separator` | **RuToolbar**<br>`surface ★: 'well' \| 'float' \| 'none' = 'well'`<br>from primitive: orientation<br>**RuToolbarItem**<br>from primitive: ruToolbarItemDisabled | `<ru-toolbar aria-label="Format">` |
| Link | `a[ruLink]` | `external: boolean = false` | `<a ruLink href="/changelog">Changelog</a>` |
| Hold-to-confirm button | `button[ruHoldButton]` as ruHoldButton | `duration: number = 1200`<br>`progress ★: 'fill' \| 'ring' = 'fill'`<br>`icon: RuIconData \| null = null`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`confirmLabel: string = 'Confirm'`<br>`(confirm): void`<br>from primitive: disabled | `<button ruHoldButton [icon]="ruTrash2" (confirm)="delete()">Delete</button>` |
| Floating action button | `button[ruFab]` | `icon: RuIconData = required`<br>`onScroll ★: 'hide' \| 'shrink' = 'hide'`<br>`scrollTarget: HTMLElement \| null = null`<br>from primitive: disabled | `<button ruFab [icon]="ruPencil" aria-label="Compose"></button>` |

## Form controls

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Form field | `ru-form-field`<br>`[ruLabel]`<br>`[ruDescription]`<br>`[ruError]` | **RuFormField**<br>`variant ★: 'stack' \| 'aside' \| 'inline' = 'stack'`<br>**RuLabel**<br>from primitive: id<br>**RuDescription**<br>from primitive: id<br>**RuError**<br>from primitive: id, ruError | `<ru-form-field><label ruLabel>Name</label><ru-field><input ruInput /></ru-field><p ruError="required">Required</p></ru-form-field>` |
| Field (text input, textarea) | `ru-field`<br>`input[ruInput]`<br>`textarea[ruTextarea]` | **RuField**<br>`variant ★: 'well' \| 'floating' \| 'inline' \| 'raised' = 'well'`<br>**RuInput**<br>from primitive: id, disabled<br>**RuTextarea**<br>from primitive: id, disabled | `<ru-field variant="floating"><input ruInput placeholder="Email" /></ru-field>` |
| Search field | `ru-field[ruSearch]`<br>`button[ruSearchClear]` | **RuSearch**<br>`ruSearch: string = ''`<br>`ruSearchCollapse: boolean = false`<br>**RuSearchClear**<br>`aria-label: string = 'Clear search'` | `<ru-field ruSearch="mod+k"><input ruInput type="search" /><button ruSearchClear></button></ru-field>` |
| Password field | `ru-field[ruPassword]`<br>`input[ruPasswordInput]`<br>`button[ruPasswordToggle]`<br>`ru-password-strength` | **RuPassword**<br>from primitive: visible, defaultVisible<br>outputs from primitive: (visibleChange)<br>**RuPasswordInput**<br>from primitive: id, disabled<br>**RuPasswordToggle**<br>`hold: boolean = false`<br>**RuPasswordStrength**<br>`value: string \| null \| undefined = ''` | `<ru-field ruPassword><input ruPasswordInput /><button ruPasswordToggle></button></ru-field>` |
| Number field | `ru-number-field` | `[(value)]: number \| null = null`<br>`min: number = -Infinity`<br>`max: number = Infinity`<br>`step: number = 1`<br>`largeStep: number = 10`<br>`disabled: boolean = false`<br>`readonly: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`variant ★: 'pocket' \| 'split' \| 'scrub' = 'pocket'`<br>`placeholder: string = ''`<br>`aria-label: string \| null = null`<br>`decreaseLabel: string = 'Decrease'`<br>`increaseLabel: string = 'Increase'` | `<ru-number-field [(value)]="seats" [min]="1" [max]="50" aria-label="Seats" />` |
| OTP input | `ru-otp` | `[(value)]: string = ''`<br>`length: number = 6`<br>`group: number = 3`<br>`pattern: string = '[0-9]'`<br>`placeholder: string = ''`<br>`disabled: boolean = false`<br>`invalid: boolean = false`<br>`variant ★: 'cells' \| 'strip' \| 'dots' = 'cells'`<br>`aria-label: string = 'One-time code'`<br>`(complete): string` | `<ru-otp [(value)]="code" (complete)="verify($event)" aria-label="Verification code" />` |
| Checkbox | `ru-checkbox` | `disabled: boolean = false`<br>`[(checked)]: boolean = false`<br>`[(indeterminate)]: boolean = false`<br>`required: boolean = false`<br>`look ★: 'fill' \| 'round' \| 'draw' = 'fill'` | `<ru-checkbox [(checked)]="terms">Accept terms</ru-checkbox>` |
| Radio group | `ru-radio-group`<br>`ru-radio` | **RuRadioGroup**<br>`disabled: boolean = false`<br>`[(value)]: T \| null = null`<br>`look ★: 'dot' \| 'pearl' \| 'cards' = 'dot'`<br>`orientation: NgpOrientation = 'vertical'`<br>**RuRadio**<br>from primitive: value, disabled | `<ru-radio-group [(value)]="plan" aria-label="Plan">` |
| Switch | `ru-switch` | `disabled: boolean = false`<br>`[(checked)]: boolean = false`<br>`required: boolean = false`<br>`look ★: 'pill' \| 'icon' \| 'liquid' = 'pill'` | `<ru-switch [(checked)]="autoDeploy">Auto-deploy</ru-switch>` |
| Segmented control | `ru-segmented` | `disabled: boolean = false`<br>`[(value)]: T \| null = null`<br>`look ★: 'thumb' \| 'ruby' \| 'expand' = 'thumb'` | `<ru-segmented [(value)]="range" aria-label="Range">` |
| Toggle group | `ru-toggle-group`<br>`[ruToggle]` as ruToggle | **RuToggleGroup**<br>`disabled: boolean = false`<br>`[(value)]: T[] = []`<br>`look ★: 'caps' \| 'fused' \| 'sunk' = 'caps'`<br>**RuToggle**<br>from primitive: ruToggle, disabled | `<ru-toggle-group [(value)]="marks" aria-label="Format">` |
| Slider | `ru-slider`<br>`ru-range-slider` | **RuSlider**<br>`min: number = 0`<br>`max: number = 100`<br>`step: number = 1`<br>`look ★: 'thin' \| 'bar' \| 'steps' = 'thin'`<br>`label: string = –`<br>`[(value)]: number = 0`<br>**RuRangeSlider**<br>`min: number = 0`<br>`max: number = 100`<br>`step: number = 1`<br>`look ★: 'thin' \| 'bar' \| 'steps' = 'thin'`<br>`label: string = –`<br>`[(value)]: [number, number] = [0, 100]` | `<ru-slider [(value)]="volume" label="Volume" />` |
| Rating | `ru-rating` | `disabled: boolean = false`<br>`[(value)]: number = 0`<br>`count: number = 5`<br>`allowHalf: boolean = false`<br>`readonly: boolean = false`<br>`look ★: 'stars' \| 'pills' \| 'numbers' = 'stars'` | `<ru-rating [(value)]="score" aria-label="Rating" />` |
| File upload | `ru-dropzone`<br>`ru-file-list`<br>`ru-file-item` | **RuDropzone**<br>`accept: string[] \| undefined = undefined`<br>`multiple: boolean = false`<br>`maxFileSize: number \| undefined = undefined`<br>`disabled: boolean = false`<br>`variant ★: 'well' \| 'row' \| 'tile' = 'well'`<br>`label: string = 'Drop files or browse'`<br>`(selected): FileList \| null`<br>`(rejected): NgpFileRejection[]`<br>**RuFileList**<br>`variant ★: 'row' \| 'tile' = 'row'`<br>**RuFileItem**<br>`name: string = required`<br>`size: number = –`<br>`progress: number \| null = null`<br>`error: string \| null = null`<br>`variant ★: 'row' \| 'tile' = 'row'`<br>`(remove): void` | `<ru-dropzone multiple accept="image/*" (selected)="add($event)" />` |
| Fieldset | `ru-fieldset` | `legend: string = required`<br>`hint: string = –`<br>`variant ★: 'stack' \| 'columns' \| 'grid' = 'stack'`<br>`disabled: boolean = false` | `<ru-fieldset legend="Profile" hint="Shown on your public page.">` |
| Tag input | `ru-tag-input` | `[(value)]: string[] = []`<br>`suggestions: readonly string[] = []`<br>`look ★: 'inside' \| 'tray' \| 'line' = 'inside'`<br>`placeholder: string = 'Add tag'`<br>`aria-label: string \| undefined = undefined`<br>`disabled: boolean = false` | `<ru-tag-input [(value)]="tags" [suggestions]="known" placeholder="Add tag" aria-label="Tags" />` |
| Smooth caret | `input[ruSmoothCaret]` | `ruSmoothCaret ★: 'glide' \| 'smear' \| 'select' = 'glide'` | `<label class="field"><input ruSmoothCaret="smear" /></label>` |
| Amount field | `ru-amount-field`<br>`[ruAutoFit]` | **RuAmountField**<br>`[(pair)]: readonly [RuAmountCurrency, RuAmountCurrency] = required`<br>`[(amount)]: number \| null = null`<br>`variant ★: 'cards' \| 'well' \| 'keypad' = 'cards'`<br>`decimals: number = 2`<br>`locale: string = inject(LOCALE_ID)`<br>**RuAutoFit**<br>`ruAutoFit: string = required`<br>`ruAutoFitMax: number = 44`<br>`ruAutoFitMin: number = 18` | `<ru-amount-field [(pair)]="pair" [(amount)]="amount" />` |

## Pickers

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Listbox | `ru-listbox` | `options: readonly RuPickOption<T>[] = required`<br>`look ★: 'pill' \| 'raised' \| 'tint' = 'pill'`<br>`bare: boolean = false`<br>from primitive: id, value, mode, disabled, compareWith<br>outputs from primitive: (valueChange) | `<ru-listbox [options]="people" [(value)]="picked" aria-label="Assignee" />` |
| Select | `ru-select` | `options: readonly RuPickOption<T>[] = required`<br>`look: 'raised' \| 'quiet' = 'raised'`<br>`placeholder: string = 'Select'`<br>`search: boolean = false`<br>`searchPlaceholder: string = 'Search'`<br>from primitive: value, disabled, compareWith, placement<br>outputs from primitive: (valueChange), (openChange) | `<ru-select [options]="statuses" [(value)]="status" placeholder="Status" aria-label="Status" />` |
| Inline select | `ru-inline-select` | `options: readonly RuPickOption<T>[] = required`<br>`[(value)]: T \| undefined = undefined`<br>`placeholder: string = 'Select'`<br>`aria-label: string \| undefined = undefined` | `<ru-inline-select [options]="themes" [(value)]="theme" aria-label="Theme" />` |
| Combobox | `ru-combobox` | `options: readonly RuPickOption<T>[] = required`<br>`[(value)]: T \| undefined = undefined`<br>`placeholder: string = 'Search'`<br>`aria-label: string \| undefined = undefined`<br>`disabled: boolean = false`<br>`complete: boolean = false`<br>`marks: boolean = false` | `<ru-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />` |
| Multi-select | `ru-multi-select` | `options: readonly RuPickOption<T>[] = required`<br>`[(value)]: T[] = []`<br>`look ★: 'inside' \| 'below' \| 'count' = 'inside'`<br>`placeholder: string = 'Add'`<br>`aria-label: string \| undefined = undefined`<br>`disabled: boolean = false` | `<ru-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />` |
| Calendar | `ru-calendar`<br>`ru-range-calendar` | **RuCalendar**<br>`look ★: 'disc' \| 'well' \| 'week' = 'disc'`<br>`bare: boolean = false`<br>from primitive: date, min, max, disabled, dateDisabled, focusedDate<br>**RuRangeCalendar**<br>`band ★: 'bridge' \| 'pill' \| 'cells' = 'bridge'`<br>`bare: boolean = false` | `<ru-calendar [(date)]="due" />` |
| Date picker | `ru-date-picker` | `disabled: boolean = false`<br>`[(date)]: Date \| undefined = undefined`<br>`look ★: 'field' \| 'pill' \| 'segments' = 'field'`<br>`placeholder: string = 'Pick a date'`<br>`aria-label: string \| undefined = undefined` | `<ru-date-picker [(date)]="due" aria-label="Due date" />` |
| Date range picker | `ru-date-range-picker` | `[(start)]: Date \| undefined = undefined`<br>`[(end)]: Date \| undefined = undefined`<br>`look ★: 'field' \| 'presets' = 'field'`<br>`band ★: 'bridge' \| 'pill' \| 'cells' = 'bridge'`<br>`placeholder: string = 'Pick dates'`<br>`aria-label: string \| undefined = undefined` | `<ru-date-range-picker [(start)]="from" [(end)]="to" aria-label="Dates" />` |
| Time field | `ru-time-field` | `disabled: boolean = false`<br>`[(value)]: string \| null = null`<br>`hour12: boolean = false`<br>`look ★: 'well' \| 'thumb' \| 'roll' = 'well'` | `<ru-time-field [(value)]="start" aria-label="Start time" />` |
| Color picker | `ru-color-picker` | `[(value)]: string = '#a50f18'`<br>`look ★: 'popover' \| 'inline' \| 'swatches' = 'popover'`<br>`swatches: readonly string[] = SWATCHES` | `<ru-color-picker [(value)]="tint" />` |
| Option list (internal parts) | `ru-option-list`<br>`ru-option-content`<br>`ru-segments`<br>`ru-range-band`<br>`[ruPickFloat]`<br>`ru-calendar-month` | **RuOptionList**<br>`active: string \| null \| undefined = null`<br>`look ★: 'pill' \| 'raised' \| 'tint' = 'pill'`<br>`quiet: boolean = false`<br>`(activate): string`<br>**RuOptionContent**<br>`option: RuPickOption<unknown> = required`<br>`selected: boolean = false`<br>`mark: 'check' \| 'box' \| 'none' = 'check'`<br>`query: string = ''`<br>**RuSegments**<br>`specs: readonly RuSegmentSpec[] = required`<br>`[(values)]: (number \| null)[] = required`<br>`look ★: 'well' \| 'thumb' \| 'roll' = 'well'`<br>`disabled: boolean = false`<br>**RuRangeBand**<br>`look ★: 'bridge' \| 'pill' \| 'cells' = 'bridge'`<br>**RuPickFloat**<br>`ruPickFloat: HTMLElement \| null \| undefined = null`<br>**RuCalendarMonth**<br>`look ★: 'disc' \| 'well' \| 'week' = 'disc'`<br>`band ★: 'bridge' \| 'pill' \| 'cells' = 'bridge'` | `<ru-option-list [active]="activeId()" (activate)="activateById($event)">` |

## Overlays

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Popover | `[ruPopoverTrigger]` as ruPopoverTrigger<br>`ru-popover` | **RuPopover**<br>`arrow: boolean = false` | `<button [ruPopoverTrigger]="panel" ruPopoverTriggerPlacement="bottom">Share</button>` |
| Tooltip | `[ruTooltip]` | `ruTooltip: string = required`<br>`ruTooltipKbd: string = ''`<br>`ruTooltipDescription: string = ''`<br>`ruTooltipArrow: boolean = false`<br>from primitive: ruTooltipPlacement, ruTooltipDisabled, ruTooltipShowDelay | `<button ruTooltip="Archive" ruTooltipKbd="e">…</button>` |
| Menu | `[ruMenuTrigger]` as ruMenuTrigger<br>`[ruSubmenuTrigger]`<br>`ru-menu`<br>`[ruMenuItem]`<br>`[ruMenuItemCheckbox]`<br>`[ruMenuItemRadioGroup]`<br>`[ruMenuItemRadio]` | **RuMenuTrigger**<br>from primitive: ruMenuTrigger, ruMenuTriggerPlacement, ruMenuTriggerOffset, ruMenuTriggerDisabled, ruMenuTriggerContext<br>**RuSubmenuTrigger**<br>from primitive: ruSubmenuTrigger, ruSubmenuTriggerPlacement<br>**RuMenu**<br>`variant ★: 'pill' \| 'rail' \| 'compact' = 'pill'`<br>**RuMenuItem**<br>from primitive: disabled, closeOnSelect<br>**RuMenuItemCheckbox**<br>from primitive: checked, disabled<br>outputs from primitive: (checkedChange)<br>**RuMenuItemRadioGroup**<br>from primitive: value<br>outputs from primitive: (valueChange)<br>**RuMenuItemRadio**<br>from primitive: value, disabled | `<button [ruMenuTrigger]="menu">Options</button>` |
| Context menu | `[ruContextMenuTrigger]`<br>`ru-context-menu` | **RuContextMenuTrigger**<br>from primitive: ruContextMenuTrigger, ruContextMenuTriggerDisabled, ruContextMenuTriggerContext<br>**RuContextMenu**<br>`variant ★: 'pill' \| 'rail' \| 'compact' = 'pill'` | `<div [ruContextMenuTrigger]="menu">…</div>` |
| Dialog and alert dialog | `[ruDialogTrigger]` as ruDialogTrigger<br>`ru-dialog`<br>`[ruDialogTitle]`<br>`[ruDialogDescription]`<br>`[ruDialogActions]`<br>`[ruDialogClose]`<br>`[ruDialogBadge]` | **RuDialogTrigger**<br>`ruDialogTrigger: TemplateRef<NgpDialogContext> = required`<br>`ruDialogTriggerCloseOnOutsideClick: boolean = true`<br>`(ruDialogTriggerClosed): R \| undefined`<br>**RuDialog**<br>`motion ★: 'scale' \| 'morph' \| 'sheet' = 'scale'`<br>`tone: 'neutral' \| 'danger' = 'neutral'`<br>from primitive: role<br>**RuDialogClose**<br>`ruDialogClose: unknown = undefined` | `<button [ruDialogTrigger]="confirm">Delete</button>` |
| Drawer | `ru-drawer` | `side: 'bottom' \| 'right' = 'bottom'`<br>`snapPoints: readonly number[] = [1]` | `<ng-template #sheet><ru-drawer [snapPoints]="[0.5, 1]">…</ru-drawer></ng-template>` |
| Hover card | `[ruHoverCardTrigger]`<br>`ru-hover-card` | **RuHoverCardTrigger**<br>from primitive: ruHoverCardTrigger, ruHoverCardTriggerPlacement<br>**RuHoverCard**<br>`arrow: boolean = false` | `<a href="…" [ruHoverCardTrigger]="card">@reazn</a>` |
| Toast card | `ru-toast-card`<br>`ru-toast` | **RuToastCard**<br>`variant ★: 'notch' \| 'island' \| 'ring' = 'notch'`<br>`status: RuToastStatus = 'neutral'`<br>`heading: string = required`<br>`body: string = –`<br>`icon: RuIconData = –`<br>`actionLabel: string = –`<br>`closable: boolean = false`<br>`open: boolean = false`<br>`timer: number \| null = null`<br>`timerKey: number = 0`<br>`(action): void`<br>`(dismiss): void` | `<ru-toast-card variant="notch" status="success" heading="Deployed" body="main is live" />` |

## Navigation

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Tabs (joined, pill, underline) | `ru-tabs`<br>`ru-tab-list`<br>`[ruTab]`<br>`[ruTabPanel]` | **RuTabs**<br>`variant ★: 'joined' \| 'well' \| 'folder' \| 'pill' \| 'ghost' \| 'underline' = 'joined'`<br>from primitive: value, activateOnFocus<br>outputs from primitive: (valueChange)<br>**RuTab**<br>from primitive: value, disabled<br>**RuTabPanel**<br>from primitive: value | `<ru-tabs variant="joined" [(value)]="tab">` |
| Navigation menu | `ru-nav-menu`<br>`ru-nav-item`<br>`ng-template[ruNavContent]`<br>`[ruNavLink]`<br>`[ruNavScope]` as ruNavScope | **RuNavMenu**<br>`variant ★: 'slide' \| 'morph' = 'slide'`<br>from primitive: value<br>outputs from primitive: (valueChange)<br>**RuNavItem**<br>`label: string = required`<br>`value: string = –`<br>`href: string = –`<br>`current: boolean = false`<br>**RuNavLink**<br>from primitive: current<br>**RuNavScope**<br>`ruNavScope: RuNavItem \| null = required` | `<ru-nav-menu aria-label="Main">` |
| Sidebar | `ru-sidebar`<br>`ru-sidebar-section`<br>`a[ruSidebarItem], button[ruSidebarItem]` | **RuSidebar**<br>`variant ★: 'raised' \| 'joined' \| 'marker' = 'raised'`<br>`[(collapsed)]: boolean = false`<br>`label: string = 'Sidebar'`<br>**RuSidebarSection**<br>`label: string = –`<br>`[(open)]: boolean = true`<br>**RuSidebarItem**<br>`label: string = required`<br>`icon: RuIconData = –`<br>`badge: string \| number = –`<br>`active: boolean = false` | `<ru-sidebar variant="joined" [(collapsed)]="collapsed">` |
| Top bar | `ru-top-bar` | `variant ★: 'glass' \| 'float' \| 'title' = 'glass'`<br>`scrollTarget: HTMLElement \| null = null`<br>`hideOnScroll: boolean = true`<br>`title: string = –` | `<ru-top-bar variant="glass" [scrollTarget]="scroller">` |
| Breadcrumbs | `ru-breadcrumbs` | `items: readonly RuCrumb[] = required`<br>`max: number = 4`<br>`variant ★: 'text' \| 'tray' \| 'back' = 'text'`<br>`label: string = 'Breadcrumb'`<br>`(navigate): RuCrumb` | `<ru-breadcrumbs [items]="[{ label: 'Home', href: '/' }, { label: 'Projects', href: '/p' }, { label: 'Ruby' }]" />` |
| Pagination | `ru-pagination` | `variant ★: 'tray' \| 'ghost' \| 'compact' = 'tray'`<br>`size: number = 7`<br>`label: string = 'Pagination'`<br>from primitive: page, pageCount, disabled<br>outputs from primitive: (pageChange) | `<ru-pagination [(page)]="page" [pageCount]="12" />` |
| Stepper | `ru-stepper`<br>`ru-step` | **RuStepper**<br>`variant ★: 'line' \| 'track' \| 'bars' = 'line'` | `<ru-stepper #s variant="line">` |
| Table of contents | `ru-toc` | `items: readonly RuTocItem[] = required`<br>`scrollRoot: HTMLElement \| null = null`<br>`variant ★: 'rail' \| 'pill' = 'rail'`<br>`label: string = 'On this page'` | `<ru-toc [items]="sections" [scrollRoot]="article" />` |
| Mobile tab bar | `ru-tab-bar` | `items: readonly RuTabBarItem[] = required`<br>`variant ★: 'pill' \| 'dock' \| 'dot' = 'pill'`<br>`label: string = 'Main'`<br>from primitive: value<br>outputs from primitive: (valueChange) | `<ru-tab-bar [items]="destinations" [(value)]="tab" variant="dock" />` |

## Disclosure and lists

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Collapsible | `[ruCollapsible], ru-collapsible`<br>`[ruCollapsibleTrigger]`<br>`ru-collapsible-content, [ruCollapsibleContent]` | **RuCollapsible**<br>from primitive: open, defaultOpen, disabled<br>outputs from primitive: (openChange)<br>**RuCollapsibleContent**<br>from primitive: motion | `<div ruCollapsible [(open)]="open">` |
| Accordion | `ru-accordion`<br>`ru-accordion-item`<br>`button[ruAccordionTrigger]`<br>`ru-accordion-content` | **RuAccordion**<br>`variant ★: 'tray' \| 'card' = 'card'`<br>from primitive: type, collapsible, value, disabled<br>outputs from primitive: (valueChange)<br>**RuAccordionItem**<br>from primitive: value, disabled<br>**RuAccordionContent**<br>from primitive: motion | `<ru-accordion variant="card" [(value)]="open" collapsible>` |
| Split accordion | `ru-split-accordion`<br>`ru-split-accordion-item` | **RuSplitAccordion**<br>`look ★: 'stack' \| 'tray' \| 'compact' = 'stack'`<br>from primitive: type, value, collapsible, disabled<br>outputs from primitive: (valueChange)<br>**RuSplitAccordionItem**<br>`title: string = required`<br>`icon: RuIconData = –`<br>`level: number = 3`<br>from primitive: value, disabled | `<ru-split-accordion look="stack" [(value)]="open">` |
| List | `ru-list`<br>`[ruListItem], ru-list-item` | **RuListItem**<br>`selected: boolean = false` | `<ru-list>` |
| Selectable list | `ru-selectable-list`<br>`[ruOption]` | **RuSelectableList**<br>`[(value)]: T[] = []`<br>`multiple: boolean = true`<br>`look ★: 'check' \| 'merge' \| 'raised' = 'check'`<br>**RuOption**<br>`value: T = required`<br>`disabled: boolean = false` | `<ru-selectable-list [(value)]="picked" aria-label="Files">` |
| Tree | `ru-tree` | `nodes: readonly RuTreeNode[] = required`<br>`look ★: 'guides' \| 'elbows' = 'guides'`<br>`aria-label: string = ''`<br>`[(selected)]: RuTreeNode \| null = null` | `<ru-tree [nodes]="files" [(selected)]="file" aria-label="Files" />` |
| Virtual list | `ru-virtual-list`<br>`ng-template[ruVirtualItem]` | **RuVirtualList**<br>`items: readonly T[] = required`<br>`itemSize: number = 36`<br>`look ★: 'lines' \| 'well' = 'lines'`<br>`trackBy: (index: number, item: T) => unknown = (i) => i` | `<ru-virtual-list [items]="logs" [itemSize]="36">` |
| Sortable list | `ru-sortable-list`<br>`ng-template[ruSortableItem]` | **RuSortableList**<br>`[(items)]: T[] = required`<br>`look ★: 'cards' \| 'rows' = 'cards'`<br>`label: (item: T) => string = (item) => String(item)` | `<ru-sortable-list [(items)]="tasks" [label]="taskLabel">` |
| Description list | `dl[ruDescriptionList]` | `layout ★: 'rows' \| 'tiles' = 'rows'` | `<dl ruDescriptionList>` |

## Data display

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Table | `ru-table`<br>`ng-template[ruCell]` | **RuTable**<br>`data: readonly T[] = required`<br>`columns: readonly RuColumn<T>[] = required`<br>`look ★: 'lines' \| 'panel' \| 'pills' = 'lines'`<br>`density: 'regular' \| 'compact' = 'regular'`<br>`narrow: 'scroll' \| 'stack' = 'scroll'`<br>`selectable: boolean = false`<br>`trackBy: (index: number, row: T) => unknown = (_, row) => row`<br>`[(selection)]: readonly T[] = []`<br>`[(sort)]: RuSort \| null = null`<br>**RuCell**<br>`ruCell: string = required` | `<ru-table [data]="rows" [columns]="cols" selectable [(selection)]="picked" [(sort)]="sort">` |
| Badge | `ru-badge` | `count: number \| undefined = undefined`<br>`max: number = 99`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'`<br>`variant ★: 'soft' \| 'solid' \| 'dot' = 'soft'` | `<ru-badge [count]="unread()" tone="accent" variant="solid" />` |
| Chip | `ru-chip` | `variant ★: 'raised' \| 'sunken' \| 'tint' = 'raised'`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'`<br>`removable: boolean = false`<br>`removeLabel: string = 'Remove'`<br>`(removed): void` | `<ru-chip variant="tint" tone="info" removable (removed)="drop(tag)">{{ tag }}</ru-chip>` |
| Avatar | `ru-avatar` | `name: string = ''`<br>`src: string = –`<br>`label: string = –`<br>`size: number = 36`<br>`shape: 'circle' \| 'square' = 'circle'`<br>`status: 'online' \| 'away' \| 'busy' \| 'offline' \| null = null` | `<ru-avatar name="Ada Lovelace" src="/ada.jpg" status="online" />` |
| Avatar group | `ru-avatar-group` | `variant ★: 'ring' \| 'fan' = 'ring'`<br>`total: number = 0`<br>`size: number = 36` | `<ru-avatar-group [total]="12" [size]="32">` |
| Stat | `ru-stat` | `label: string = –`<br>`value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`trend: number = –`<br>`goodWhen: 'up' \| 'down' = 'up'`<br>`locale: string = inject(LOCALE_ID)` | `<ru-card><ru-stat label="Revenue" [value]="12480" [format]="eur" [trend]="0.124" /></ru-card>` |
| Progress | `ru-progress` | `value: number \| null = null`<br>`min: number = 0`<br>`max: number = 100`<br>`variant ★: 'bar' \| 'segments' \| 'ring' = 'bar'`<br>`segments: number = 12`<br>`size: number = 48`<br>`showValue: boolean = false` | `<ru-progress [value]="42" aria-label="Upload" />` |
| Meter | `ru-meter` | `value: number = 0`<br>`min: number = 0`<br>`max: number = 100`<br>`warn: number \| undefined = undefined`<br>`danger: number \| undefined = undefined`<br>`variant ★: 'bar' \| 'gauge' = 'bar'`<br>`showValue: boolean = true` | `<ru-meter [value]="used()" [max]="quota()" [warn]="quota() * 0.75" [danger]="quota() * 0.9" />` |
| Code block | `ru-code-block`<br>`ru-code-frame` | **RuCodeBlock**<br>`code: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'ts'`<br>`filename: string = –`<br>`look ★: 'tab' \| 'pill' \| 'notch' = 'tab'`<br>`lineNumbers: boolean = true`<br>`copyable: boolean = true`<br>**RuCodeFrame**<br>`filename: string = –`<br>`copy: string = –`<br>`look ★: 'tab' \| 'pill' \| 'notch' = 'tab'` | `<ru-code-block lang="ts" filename="clamp.ts" [code]="source" />` |
| Diff view | `ru-diff` | `diff: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'ts'`<br>`filename: string = –`<br>`view: 'unified' \| 'split' = 'unified'`<br>`look ★: 'tint' \| 'bar' = 'tint'`<br>`frame: 'tab' \| 'pill' \| 'notch' = 'tab'` | `<ru-diff lang="ts" filename="clamp.ts" [diff]="patch" view="split" />` |
| Timeline | `ru-timeline`<br>`ru-timeline-item` | **RuTimeline**<br>`look ★: 'rail' \| 'badges' \| 'dated' = 'rail'`<br>from primitive: entrance, step<br>**RuTimelineItem**<br>`time: RuTimeInput = required`<br>`icon: RuIconData = –` | `<ru-timeline look="badges">` |
| Key-value inline (two builds) | `ru-meta`<br>`ru-meta-line`<br>`[ruMetaItem]` | **RuMeta**<br>`variant ★: 'dots' \| 'icons' \| 'chips' = 'dots'`<br>**RuMetaLine**<br>`look ★: 'dots' \| 'chips' \| 'icons' = 'dots'`<br>**RuMetaItem**<br>`icon: RuIconData = –` | `<ru-meta><span>Updated {{ at \| ruRelativeTime }}</span><span>main</span></ru-meta>` |
| Relative time | `ruRelativeTime` | – | `{{ updatedAt \| ruRelativeTime }}` |
| Sparkline | `ru-sparkline` | `values: readonly number[] = required`<br>`look ★: 'line' \| 'area' \| 'bars' = 'line'` | `<ru-sparkline [values]="daily" aria-label="Tokens per day, up 12%" />` |
| Hover roster | `ru-roster`<br>`ru-letter-roll` | **RuRoster**<br>`people: readonly RuRosterPerson[] = required`<br>`variant ★: 'tray' \| 'stack' \| 'display' = 'tray'`<br>`label: string = ''`<br>`(picked): RuRosterPerson`<br>**RuLetterRoll**<br>`text: string = required`<br>`direction: number = 1` | `<ru-roster [people]="team" variant="stack" label="Design" (picked)="open($event)" />` |

## Layout and surfaces

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Surface and well | `[ruSurface]`<br>`[ruWell], ru-well` | **RuSurface**<br>from primitive: ruSurface, paint, shape, shapeTarget<br>**RuWell**<br>from primitive: shape, shapeTarget | `<div ruSurface="1">raised</div>` |
| Card and notch card | `ru-card, [ruCard]`<br>`[ruCardAction]` | **RuCard**<br>`layer: 0 \| 1 = 1`<br>`interactive: boolean = false`<br>`notch: 'top-left' \| 'top-right' \| 'bottom-right' \| 'bottom-left' = 'top-right'`<br>`notchTarget: HTMLElement \| null = null` | `<ru-card>` |
| Stack, cluster, grid | `ru-stack`<br>`ru-cluster`<br>`ru-grid` | **RuStack**<br>`gap: RuSpace = 4`<br>`align: 'stretch' \| 'start' \| 'center' \| 'end' = 'stretch'`<br>**RuCluster**<br>`gap: RuSpace = 3`<br>`align: 'start' \| 'center' \| 'end' \| 'baseline' = 'center'`<br>`justify: 'start' \| 'center' \| 'end' \| 'space-between' = 'start'`<br>**RuGrid**<br>`gap: RuSpace = 4`<br>`min: string = '240px'` | `<ru-stack gap="5">…</ru-stack>` |
| Separator | `ru-separator` | `variant ★: 'line' \| 'groove' \| 'fade' = 'line'`<br>from primitive: orientation | `<ru-separator />` |
| Scroll area | `ru-scroll-area` | `orientation: 'vertical' \| 'horizontal' = 'vertical'`<br>`edge ★: 'none' \| 'fade' \| 'blur' = 'none'` | `<ru-scroll-area style="height: 240px" edge="fade">…long content…</ru-scroll-area>` |
| Bento grid | `ru-bento`<br>`[ruBentoItem]` | **RuBento**<br>`columns: number = 4`<br>`rowHeight: string = '136px'`<br>**RuBentoItem**<br>`cols: number = 1`<br>`rows: number = 1` | `<ru-bento>` |
| Aspect frame | `ru-aspect-frame` | `ratio: string \| number = '7/5'`<br>from primitive: shape, shapeTarget | `<ru-aspect-frame ratio="7/5"><img src="…" alt="…" /></ru-aspect-frame>` |
| Section | `ru-section` | `heading: string = required`<br>`description: string = –`<br>`layout: 'stacked' \| 'aside' = 'stacked'` | `<ru-section heading="Billing" description="Plan, seats and invoices.">…</ru-section>` |
| Split pane | `ru-split-pane` | `[(size)]: number = 50`<br>`orientation: 'horizontal' \| 'vertical' = 'horizontal'`<br>`look ★: 'pill' \| 'line' = 'pill'`<br>`min: number = 120`<br>`snaps: readonly number[] = []`<br>`aria-label: string = 'Resize panes'` | `<ru-split-pane [(size)]="split" [min]="160">` |
| Shape clip | `[ruShapeClip]` | – | `<figure ruShape ruLayer="1"><img ruShapeClip src="…" alt="…" /></figure>` |

## Feedback and status

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Banner | `ru-banner` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'info'`<br>`variant ★: 'tint' \| 'raised' \| 'solid' = 'tint'`<br>`icon: RuIconData = –`<br>`dismissible: boolean = false`<br>`[(open)]: boolean = true` | `<ru-banner status="warning" dismissible>` |
| Inline alert | `ru-alert` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'info'`<br>`variant ★: 'field' \| 'well' \| 'compact' = 'field'`<br>`heading: string = –`<br>`icon: RuIconData = –` | `<ru-alert status="warning" heading="Unsaved changes">Leaving now discards them.</ru-alert>` |
| Spinner | `ru-spinner` | `variant ★: 'arc' \| 'orbit' \| 'matrix' = 'arc'`<br>`size: number = 16`<br>`label: string = 'Loading'` | `<ru-spinner />` |
| Skeleton | `ru-skeleton`<br>`[ruSkeleton]` | **RuSkeleton**<br>`shape: 'text' \| 'pill' \| 'card' \| 'circle' = 'text'`<br>`variant ★: 'sweep' \| 'pulse' = 'sweep'`<br>**RuSkeletonOf**<br>`ruSkeleton: boolean = false` | `<ru-skeleton shape="circle" />` |
| Status dot | `ru-status-dot` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'`<br>`variant ★: 'halo' \| 'ring' \| 'led' = 'halo'`<br>`pulse: boolean = false`<br>`label: string = –` | `<ru-status-dot status="success" /> Ready` |
| Empty state block | `ru-empty-state` | `icon: RuIconData = required`<br>`text: string = required`<br>`variant ★: 'badge' \| 'well' \| 'row' = 'badge'` | `<ru-empty-state [icon]="ruInbox" text="No issues yet">` |

## Media

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Image | `ru-image` | `src: string = ''`<br>`alt: string = required`<br>`ratio: string \| number = '7/5'`<br>`placeholder: string = ''`<br>`reveal ★: 'blur' \| 'dots' \| 'rise' = 'blur'`<br>`lazy: boolean = true` | `<ru-image src="cover.jpg" placeholder="cover-lqip.jpg" alt="Dunes" ratio="7/5" />` |
| Video player | `ru-video` | `src: string = required`<br>`poster: string = ''`<br>`label: string = required`<br>`ratio: string \| number = '16/9'`<br>`variant ★: 'pill' \| 'corner' = 'pill'`<br>`loop: boolean = true` | `<ru-video src="clip.webm" poster="clip.jpg" label="Product tour" ratio="16/10" />` |
| Device mockup | `ru-device` | `kind: 'phone' \| 'laptop' \| 'browser' = 'phone'`<br>`cutout ★: 'notch' \| 'island' = 'island'`<br>`url: string = ''`<br>`tab: string = ''` | `<ru-device kind="phone" cutout="island"><img src="screen.png" alt="…" /></ru-device>` |
| Carousel and deck | `ru-carousel`<br>`[ruSlide]`<br>`ru-deck` | **RuCarousel**<br>`variant ★: 'peek' \| 'bleed' = 'peek'`<br>`label: string = required`<br>`[(index)]: number = 0`<br>**RuDeck**<br>`label: string = required`<br>`[(index)]: number = 0` | `<ru-carousel variant="peek" label="Projects" [(index)]="i">` |
| Lightbox | `[ruLightbox]` as ruLightbox<br>`[ruLightboxGroup]` | **RuLightbox**<br>`ruLightbox: string = ''`<br>`ruLightboxLook ★: 'bleed' \| 'ambient' = 'bleed'`<br>**RuLightboxGroup**<br>`ruLightboxGroup ★: 'bleed' \| 'ambient' = 'bleed'` | `<button ruLightbox="full.jpg" aria-label="Open dunes"><ru-image src="thumb.jpg" alt="Dunes" /></button>` |
| Compare slider | `ru-compare`<br>`[ruBefore]`<br>`[ruAfter]` | **RuCompare**<br>`variant ★: 'line' \| 'stack' \| 'split' = 'line'`<br>`label: string = 'Compare'`<br>`ratio: string \| number = '3/2'`<br>`[(value)]: number = 50` | `<ru-compare [(value)]="split" label="Colour grade">` |
| Marquee | `ru-marquee` | `speed: number = 40`<br>`reverse: boolean = false` | `<ru-marquee speed="40"><span>Linear</span><span>Figma</span>…</ru-marquee>` |
| Showcase frame | `ru-showcase-frame` | `look ★: 'tabs' \| 'drawer' \| 'split' = 'tabs'`<br>`code: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'html'`<br>`filename: string = –` | `<ru-showcase-frame [code]="source" lang="html"><button ruButton>Save</button></ru-showcase-frame>` |
| Expand gallery | `ru-expand-gallery` | `items: readonly RuGalleryItem[] = required`<br>`variant ★: 'notch' \| 'fisheye' \| 'focus' = 'notch'`<br>`orientation: 'auto' \| 'horizontal' \| 'vertical' = 'auto'`<br>`[(active)]: number = 0`<br>`(opened): RuGalleryItem` | `<ru-expand-gallery [items]="covers" variant="notch" (opened)="open($event)" />` |
| Pinch-off player | `ru-pinch-player` | `[(playing)]: boolean = false`<br>`variant ★: 'pinch' \| 'notch' \| 'grow' = 'pinch'`<br>`progress: number = 0`<br>`time: string = ''` | `<ru-pinch-player [(playing)]="playing" [progress]="0.4" time="1:24" />` |

## AI

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Prompt composer | `ru-prompt-composer` as ruPromptComposer<br>`ru-attachment` | **RuPromptComposer**<br>`look ★: 'tray' \| 'pill' \| 'dock' = 'tray'`<br>`streaming: boolean = false`<br>`placeholder: string = 'Ask anything'`<br>`label: string = 'Prompt'`<br>`(stop): void`<br>outputs from primitive: (send)<br>**RuAttachment**<br>`name: string = required`<br>`(removed): void` | `<ru-prompt-composer look="tray" [streaming]="busy()" (send)="ask($event)" (stop)="cancel()">` |
| Thread | `ru-thread` as ruThread | `jump ★: 'round' \| 'pill' = 'round'` | `<ru-thread>` |
| Message | `ru-message`<br>`ru-message-actions`<br>`ru-message-buttons` | **RuMessage**<br>`from: 'user' \| 'assistant' = 'assistant'`<br>`streaming: boolean = false`<br>**RuMessageActions**<br>`look ★: 'tray' \| 'quiet' \| 'float' = 'tray'`<br>`actions: readonly RuMessageAction[] = ['copy', 'retry', 'rate']`<br>`text: string = ''`<br>`[(rating)]: 'up' \| 'down' \| null = null`<br>`(retry): void`<br>`(edit): void` | `<ru-message from="assistant" [streaming]="busy()">` |
| Streaming text | `ru-streaming-text` | `text: string = required`<br>`streaming: boolean = false`<br>`reveal ★: 'fade' \| 'blur' \| 'ink' = 'fade'` | `<ru-streaming-text [text]="answer()" [streaming]="busy()" reveal="blur" />` |
| Reasoning and tool call | `ru-reasoning`<br>`ru-tool-call` | **RuReasoning**<br>`running: boolean = false`<br>`indicator ★: 'shimmer' \| 'dots' \| 'ascii' = 'shimmer'`<br>`seconds: number = –`<br>`[(open)]: boolean = false`<br>**RuToolCall**<br>`status: 'running' \| 'done' \| 'error' = 'running'`<br>`look ★: 'spinner' \| 'ring' \| 'rail' = 'spinner'` | `<ru-reasoning [running]="thinking()" indicator="dots">` |
| Suggestions | `ru-suggestions`<br>`button[ruSuggestion]` | **RuSuggestions**<br>`look ★: 'chips' \| 'cards' \| 'list' = 'chips'`<br>from primitive: step<br>**RuSuggestion**<br>from primitive: ruSuggestion | `<ru-suggestions look="cards">` |

## Effects

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Sliding number | `ru-sliding-number` | `value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`locale: string = inject(LOCALE_ID)`<br>`variant ★: 'roll' \| 'slide' \| 'odometer' = 'roll'` | `<ru-sliding-number [value]="credits()" [format]="{ style: 'currency', currency: 'EUR' }" />` |
| Number flow | `ru-number-flow` | `value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`locale: string = inject(LOCALE_ID)`<br>`variant ★: 'roll' \| 'spin' \| 'drop' = 'roll'` | `<ru-number-flow [value]="price()" [format]="{ style: 'currency', currency: 'EUR' }" />` |
| Text loop | `ru-text-loop` | `words: readonly string[] = required`<br>`interval: number = 2600`<br>`variant ★: 'roll' \| 'blur' \| 'letters' = 'roll'` | `<ru-text-loop [words]="words" variant="blur" />` |
| Text shimmer | `[ruTextShimmer]` | `ruTextShimmer ★: 'sweep' \| 'glint' \| 'breathe' = 'sweep'` | `<span ruTextShimmer>Thinking</span>` |
| Text reveal | `ru-text-reveal` | `text: string = required`<br>`entrance ★: 'rise' \| 'blur' \| 'spring' = 'blur'`<br>`step: number = 60` | `<ru-text-reveal text="Components that feel tactile." entrance="blur" />` |
| Text scramble | `ru-text-scramble` | `text: string = required`<br>`variant ★: 'sweep' \| 'random' = 'sweep'` | `<ru-text-scramble [text]="title" variant="random" />` |
| Animate height | `[ruAnimateHeight]` | `ruAnimateHeight ★: RuAnimateHeightVariant \| '' = ''` | `<div ruAnimateHeight>@if (error()) { <p>{{ error() }}</p> }</div>` |
| Layout transition | `[ruLayout]` | `ruLayout ★: 'glide' \| 'spring' \| 'size' = 'glide'` | `<li ruLayout="spring">…</li>` |
| Content swap | `ru-content-swap` | `key: unknown = required`<br>`direction: number = 1`<br>`axis: 'x' \| 'y' = 'x'`<br>`distance: string = '12px'` | `<ru-content-swap [key]="copied()" [direction]="0">` |
| In view and stagger | `[ruInView]`<br>`[ruStagger]` | **RuInView**<br>`ruInView ★: 'rise' \| 'blur' \| 'spring' = 'rise'`<br>**RuStagger**<br>`ruStagger ★: 'rise' \| 'blur' \| 'spring' = 'rise'`<br>`ruStaggerStep: number = 50` | `<section ruInView="blur">…</section>` |
| Tilt, spotlight, magnetic | `[ruTilt]`<br>`[ruSpotlight]`<br>`[ruMagnetic]` | **RuTilt**<br>`ruTilt: number = 8`<br>**RuSpotlight**<br>`ruSpotlight ★: 'glow' \| 'tint' = 'glow'`<br>**RuMagnetic**<br>`ruMagnetic: number = 0.25`<br>`ruMagneticRadius: number = 48` | `<div ruTilt>…</div>` |
| Progressive blur | `ru-progressive-blur` | `side: 'top' \| 'bottom' = 'bottom'`<br>`blur: number = 12`<br>`tint: boolean = false` | `<div class="scroll-area"> … <ru-progressive-blur side="bottom" /></div>` |
| Scroll fade | `[ruScrollFade]` | `ruScrollFade: 'x' \| 'y' = 'x'` | `<div class="scroller" ruScrollFade>…</div>` |

## Dot matrix

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Dot matrix | `ru-dot-matrix` | `cols: number = 8`<br>`rows: number = 8`<br>`dot: number = 8`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`mask: DotMask \| null = null`<br>`frame: DotFrame \| null = null`<br>`loop: DotLoop \| null = null`<br>`morph: 'fade' \| 'travel' = 'fade'`<br>`order: DotOrder = DOT_ORDER.random`<br>`duration: number = RU_DURATION.morph`<br>`stagger: number = RU_DURATION.morph` | `<ru-dot-matrix [cols]="8" [rows]="8" [frame]="frame" />` |
| Dot text | `ru-dot-text` | `text: string = ''`<br>`font: '5x7' \| '3x5' = '5x7'`<br>`cells: number \| undefined = undefined`<br>`align: 'start' \| 'center' \| 'end' = 'start'`<br>`color: number = 0`<br>`morph: 'fade' \| 'travel' = 'fade'`<br>`order: DotOrder = DOT_ORDER.random`<br>`dot: number = 6`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'` | `<ru-dot-text text="12:45" [cells]="5" />` |
| Dot loader | `ru-dot-loader` | `variant: 'orbit' \| 'scan' \| 'pulse' \| 'snake' \| 'rain' = 'orbit'`<br>`dot: number = 6`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`label: string = 'Loading'` | `<ru-dot-loader variant="snake" />` |
| Dot progress | `ru-dot-bar`<br>`ru-dot-ring`<br>`ru-dot-percent` | **RuDotBar**<br>`cols: number = 24`<br>`rows: number = 2`<br>`dot: number = 6`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 0`<br>from primitive: value, min, max<br>**RuDotRing**<br>`size: number = 15`<br>`dot: number = 6`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 0`<br>`text: string \| undefined = undefined`<br>from primitive: value, min, max<br>**RuDotPercent**<br>`dot: number = 6`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 0`<br>from primitive: value, min, max | `<ru-dot-ring [value]="60" />` |
| Dot chart | `ru-dot-chart` | `values: readonly number[] = required`<br>`rows: number = 6`<br>`max: number \| undefined = undefined`<br>`dot: number = 12`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 1`<br>`accent: number \| null = null`<br>`[(active)]: number \| null = null` | `<ru-dot-chart [values]="week" [accent]="6" />` |
| Dot icon | `ru-dot-icon` | `name: DotIconName = required`<br>`dot: number = 4`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 0`<br>`morph: 'fade' \| 'travel' = 'travel'`<br>`order: DotOrder = DOT_ORDER.random`<br>`label: string \| undefined = undefined` | `<ru-dot-icon name="heart" morph="fade" />` |
| Glyph widgets | `ru-dot-countdown`<br>`ru-dot-battery` | **RuDotCountdown**<br>`remaining: number = required`<br>`total: number = 60`<br>`variant ★: 'digits' \| 'ring' = 'digits'`<br>`dot: number = 5`<br>`shape: 'round' \| 'square' = 'round'`<br>**RuDotBattery**<br>`charging: boolean = false`<br>`low: number = 0.2`<br>`dot: number = 6`<br>`shape: 'round' \| 'square' = 'round'`<br>from primitive: value, max | `<ru-dot-countdown [remaining]="42" variant="ring" />` |

## Pixel effects

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Dither | `[ruDither]` | `ruDither = DITHER_DEFAULTS.algorithm`<br>`palette: readonly string[] = DITHER_DEFAULTS.palette`<br>`pixel: number = DITHER_DEFAULTS.pixel`<br>`trigger: 'none' \| 'view' \| 'hover' \| 'scroll' = DITHER_DEFAULTS.trigger` | `<figure ruDither="atkinson" trigger="hover"><img src="…" alt="…" /></figure>` |
| ASCII | `[ruAscii]` | `ruAscii = ASCII_DEFAULTS.ramp`<br>`cell: number = ASCII_DEFAULTS.cell`<br>`color = ASCII_DEFAULTS.color`<br>`trigger: AsciiOptions['trigger'] = ASCII_DEFAULTS.trigger`<br>`pointer: boolean = ASCII_DEFAULTS.pointer` | `<figure ruAscii color="sampled" pointer><img src="…" alt="…" /></figure>` |
| ASCII art | `ru-ascii-art` | `pattern: 'torus' \| 'noise' \| 'wave' = ASCII_ART_DEFAULTS.pattern`<br>`ramp = ASCII_ART_DEFAULTS.ramp`<br>`cell: number = ASCII_ART_DEFAULTS.cell`<br>`color: string \| readonly string[] = ASCII_ART_DEFAULTS.color`<br>`label: string = required` | `<ru-ascii-art pattern="torus" label="Spinning ring" />` |
| Shaders | `[ruPixelFx]` | `ruPixelFx = PIXEL_FX_DEFAULTS.mode`<br>`cell: number = PIXEL_FX_DEFAULTS.cell`<br>`color = PIXEL_FX_DEFAULTS.color`<br>`pointer: boolean = PIXEL_FX_DEFAULTS.pointer`<br>`trigger: PixelFxOptions['trigger'] = PIXEL_FX_DEFAULTS.trigger` | `<figure ruPixelFx="halftone" trigger="scroll" pointer><img src="…" alt="…" /></figure>` |

## Page-level patterns

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Command menu | `ru-command-menu` as ruCommandMenu<br>`[ruCommandTrigger]`<br>`[ruCommandOption]` | **RuCommandMenu**<br>`commands: readonly RuCommand[] = required`<br>`variant ★: 'palette' \| 'raycast' \| 'spotlight' = 'palette'`<br>`placeholder: string = 'Search'`<br>`shortcut: string = ''`<br>`recents: number = 4`<br>`storageKey: string = 'ru-command-recent'`<br>`(ran): RuCommand`<br>**RuCommandTrigger**<br>`ruCommandTrigger: RuCommandMenu = required`<br>**RuCommandOption**<br>`ruCommandOption: RuCommandHit = required` | `<ru-command-menu #cmd [commands]="commands" shortcut="mod+k" />` |
| Settings | `ru-settings-section`<br>`ru-settings-row` | **RuSettingsSection**<br>`heading: string = required`<br>`description: string = –`<br>`look ★: 'stacked' \| 'aside' \| 'tab' = 'stacked'`<br>**RuSettingsRow**<br>`label: string = required`<br>`description: string = –` | `<ru-settings-section heading="Notifications" description="Where we reach you.">` |
| Page header | `ru-page-header`<br>`[ruPageAction]` | **RuPageHeader**<br>`heading: string = required`<br>`description: string = –`<br>`menu: TemplateRef<any> \| null = null`<br>`look ★: 'plain' \| 'condense' \| 'notch' = 'plain'` | `<ru-page-header heading="Issues" description="Everything assigned to the team." [menu]="more">` |
| State view (empty, error, not found) | `ru-state-view`<br>`[ruStateArt]`<br>`ru-ascii-drawing` | **RuStateView**<br>`heading: string = required`<br>`look ★: 'art' \| 'ascii' \| 'quiet' = 'art'`<br>`alert: boolean = false`<br>**RuAsciiDrawing**<br>`art: string = required` | `<ru-state-view heading="No issues yet">` |
| Onboarding checklist | `ru-onboarding-checklist` | `heading: string = 'Get started'`<br>`steps: readonly RuOnboardingStep[] = required`<br>`look ★: 'list' \| 'ring' \| 'timeline' = 'list'`<br>`(start): RuOnboardingStep` | `<ru-onboarding-checklist heading="Get started" [steps]="steps()" (start)="run($event)" />` |
| Auth form | `ru-auth-form`<br>`[ruAuthBrand]` | **RuAuthForm**<br>`[(mode)]: 'sign-in' \| 'sign-up' = 'sign-in'`<br>`[(step)]: 'details' \| 'code' = 'details'`<br>`look ★: 'card' \| 'split' \| 'bare' = 'card'`<br>`pending: boolean = false`<br>`error: string \| null = null`<br>`codeLength: number = 6`<br>`(requestCode): RuAuthDetails`<br>`(verify): { email: string; code: string }` | `<ru-auth-form [(step)]="step" [pending]="busy()" (requestCode)="send($event)" (verify)="check($event)" />` |
| Theme and motion settings | `ru-appearance-settings` | `look ★: 'rows' \| 'compact' \| 'tiles' = 'rows'` | `<ru-appearance-settings look="compact" />` |

## Showpieces

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Preloaders | `ru-words-preloader`<br>`ru-counter-preloader`<br>`ru-pixel-preloader` | **RuWordsPreloader**<br>`progress: number \| null = null`<br>`(done): void`<br>`words: readonly string[] = HELLO`<br>`variant ★: 'curtain' \| 'aperture' \| 'split' = 'curtain'`<br>**RuCounterPreloader**<br>`progress: number \| null = null`<br>`(done): void`<br>`variant ★: 'corner' \| 'ring' \| 'rise' = 'corner'`<br>**RuPixelPreloader**<br>`progress: number \| null = null`<br>`(done): void`<br>`variant ★: 'radial' \| 'dots' \| 'dither' = 'radial'`<br>`origin: { x: number; y: number } \| null = null` | `<ru-words-preloader [progress]="loaded()" (done)="ready.set(true)" />` |
| Cursor | `[ruCursor]`<br>`ru-cursor-layer`<br>`ru-cursor-trail` | **RuCursor**<br>`ruCursor ★: 'ring' \| 'snap' \| 'comet' = 'ring'`<br>**RuCursorTrail**<br>`variant ★: 'photo' \| 'chip' \| 'stamp' = 'photo'`<br>`images: readonly string[] = []`<br>`icons: readonly RuIconData[] = []`<br>`max: number = 8` | `<section ruCursor="ring">` |
| Motion grid | `ru-motion-grid` | `pattern ★: 'wave' \| 'ripple' \| 'twinkle' = 'wave'`<br>`cell ★: 'tile' \| 'dot' \| 'plus' = 'tile'`<br>`size: number = 14`<br>`gap: number = 6` | `<ru-motion-grid pattern="ripple" cell="dot" style="height: 220px" />` |
| Dynamic island | `ru-island`<br>`ng-template[ruIslandState]`<br>`ng-template[ruIslandSide]`<br>`ru-waveform` | **RuIsland**<br>`state: string = 'idle'`<br>`variant ★: 'ink' \| 'hang' \| 'split' = 'ink'`<br>**RuIslandState**<br>`ruIslandState: string = required`<br>**RuIslandSide**<br>`ruIslandSide: string = required`<br>**RuWaveform**<br>`bars: number = 5` | `<ru-island [state]="state()">` |
| Morphing popover | `ru-morph-popover` | `variant ★: 'pill' \| 'corner' = 'pill'`<br>`label: string = required`<br>`icon: RuIconData = required`<br>`[(open)]: boolean = false` | `<ru-morph-popover label="Share" [icon]="ruShare">…card content…</ru-morph-popover>` |
| Morphing dialog | `ru-morph-dialog` | `variant ★: 'stack' \| 'split' = 'stack'`<br>`src: string = required`<br>`title: string = required`<br>`meta: string = ''`<br>`[(open)]: boolean = false` | `<ru-morph-dialog src="/cover.jpg" title="Dunes" meta="Pixel study · 2026">…body…</ru-morph-dialog>` |
| Dock | `ru-dock` | `items: readonly RuDockItem[] = required`<br>`variant ★: 'magnify' \| 'shelf' = 'magnify'`<br>`(activate): RuDockItem` | `<ru-dock [items]="apps" aria-label="Apps" (activate)="open($event)" />` |

## Services

All are `providedIn: 'root'`; inject them.

| Service | Members | Example |
|---|---|---|
| `RuMotion` | `speed`: signal index into `RU_SPEEDS` (Instant 0, Swift .55, Brisk .75, Default 1, Calm 1.35, Slow 1.8)<br>`factor`, `instant`: computed<br>`spring`, `bouncy`: CSS `linear()` easings<br>`ms(base)`: base ms × speed | `motion.speed.set(0)` |
| `RuTheme` | `mode`: signal `'system' \| 'light' \| 'dark'`, stored<br>`resolved`: computed `'light' \| 'dark'` | `theme.mode.set('dark')` |
| `RuToaster` | `show(text \| RuToastOptions): RuToastRef` with `dismiss()` and `update()`<br>`promise(task, { loading, success, error }, options?)`<br>Options: `title`, `body`, `status`, `icon`, `action { label, run }`, `variant`, `placement`, `duration` | `toaster.show({ title: 'Saved', status: 'success' })` |
| `RuHotkeys` | `bind(shortcut, handler, options?)`: returns an unbind function<br>`enter(scope, { modal? })`: returns a leave function<br>`scope`, `active`: computed<br>`labels(shortcut)`, `text(shortcut)`: key labels for the platform | `hotkeys.bind('mod+k', open)` |
| `RuAnnouncer` | `polite(msg)`, `assertive(msg)`, `announce(msg, politeness)`, `clear()` | `announcer.polite('Copied')` |
| `RuBreakpoints` | `isMobile`, `isTablet`, `hover`: signals<br>`pointer`: computed `'fine' \| 'coarse'` | `@if (bp.isMobile()) { … }` |
| `RuScrollLock` | `lock()`: returns an unlock function, counts nested locks<br>`locked`: computed | `const unlock = scrollLock.lock()` |
| `RuShapeAnimator` | Animates shape paths frame by frame for morphs. Used by showpieces. | – |

## Functions and shape kinds

| Export | What it does |
|---|---|
| `provideShapeKinds({ name: kind })` | Registers shape kinds by name for `[ruShape]="'name'"`. |
| `rectShape`, `notchShape`, `tabsShape`, `badgeNotchShape` | The built-in single-outline kinds. |
| `groupShape`, `bridgeShape`, `edgeNotchShape` | Joins: one outline around several elements, a concave bridge between two, a notch at an edge. Pass the elements with `ruShapeTargets`. |
| `springEasing(bounce?)`, `springCurve(bounce?)` | A spring as a CSS `linear()` string, or as a JS curve. |
| `motionBlur(el, duration, amount, axis?)` | The directional blur for travelling elements (motion rule 3). |
| `originFrom(trigger, popup)` | Points a popup's `transform-origin` at its trigger (motion rule 1). |
| `relativeTime(value, now?, style?, locale?)` | The string behind the `ruRelativeTime` pipe. |
| `injectMorph(bounce?, base?)` | The FLIP helper behind the morphing popover and dialog. |

Icons are documented in `icons.md`.
