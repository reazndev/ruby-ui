# API reference

Every public component, directive and pipe in `@reazndev/ruby-ui`, grouped like `components-v1.md`.
Import by component, for example `@reazndev/ruby-ui/button`, or by category.
Kbd comes from `/fields`, Hotkey from `/patterns`. Chart frame is internal.
The card slots `[rubyCardHeader]` and `[rubyCardFooter]` are projection selectors.
For category imports,
import a component from `@reazndev/ruby-ui/<folder>`, such as `@reazndev/ruby-ui/actions`. The root,
`@reazndev/ruby-ui`, holds the foundations: motion speed, theme, shape engine and interactions.

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
// imports: [RubyButtonImports, RubyCardImports]
```

Each import group includes the parts of a component. For example, `RubyCardImports`
contains `RubyCard` and `RubyCardAction`. You can also import either on its own.

## How to read the tables

| Mark | Meaning |
| --- | --- |
| `name: type = default` | An input. `required` means `input.required()`. A union of quoted values lists every value the input takes. |
| `[(name)]` | A model: bind it two-way, or listen to `(nameChange)`. |
| `(name): T` | An output and its payload. |
| from primitive | Inputs and outputs forwarded from an ng-primitives or CDK host directive, under the name shown. |

Inputs named `look` choose between the named options a component kept after the picks (for
example `ruby-accordion look="tray"`); the default is the picked default. Button `variant` sets the
kind of button: `secondary` is the quiet everyday button, `primary` and `danger` are the call to
action, `float` is the popup paint for controls over photos and video, `ghost` has no fill.

Inputs with a `ruby` alias are directive inputs: `[rubyTooltip]="'Save'"` sets the tooltip's label.
Components that can load take `loading` and forward it to the auto skeleton (`[rubySkeleton]`), so
`rubySkeletonDelay` and `rubySkeletonMinDuration` appear under "from primitive".

## Foundations

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Shape | `[rubyShape]` as rubyShape | `rubyShape: ShapeKind \| string \| null \| undefined = ''`<br>`rubyShapeTarget: ElementInput = null`<br>`rubyShapeTargets: readonly ElementInput[] = []` | `<div rubyShape rubyLayer="1">…</div>` |
| Layer | `[rubyLayer]` | `rubyLayer: -2 \| -1 \| 0 \| 1 = -1`<br>`rubyPaint: 'float' \| 'control' \| 'quiet' \| 'primary' = 'float'` | `<div rubyShape rubyLayer="-1">card</div>` |
| Interactive | `[rubyInteractive]` | `rubyInteractiveDisabled: boolean = false` | `<div rubyInteractive rubyLayer="1">…</div>` |
| Hover zone | `[rubyHoverZone]` as rubyHoverZone | `rubyHoverZone: string = required`<br>`(rubyHoverZoneChange): HTMLElement \| null` | `<div rubyHoverZone="button" (rubyHoverZoneChange)="tip($event)">…</div>` |
| Sliding indicator | `[rubyIndicator]` as rubyIndicator | `rubyIndicator: HTMLElement \| ElementRef<HTMLElement> \| null \| undefined = null` | `<span class="thumb" [rubyIndicator]="active()" rubyShape rubyLayer="1"></span>` |
| Icon | `ruby-icon` | `icon: RubyIconData = required`<br>`morph: 'ease' \| 'spring' \| 'stagger' = 'ease'`<br>`badge: boolean = false`<br>`set: 'lucide' \| 'hugeicons' = –` | `<ruby-icon [icon]="rubyCheck" />` |
| Icon state | `ruby-icon-state` | `icon: RubyIconData = required`<br>`state: 'idle' \| 'busy' \| 'done' \| 'error' = 'idle'`<br>`morph: 'ease' \| 'spring' \| 'stagger' = 'stagger'`<br>`reaction: 'spin' \| 'ring' \| 'pop' \| 'fly' \| 'shake' = –` | `<ruby-icon-state [icon]="rubyCopy" [state]="copied() ? 'done' : 'idle'" />` |
| Kbd | `ruby-kbd` | `keys: string = required`<br>`platform: 'auto' \| 'apple' \| 'other' = 'auto'` | – |
| Hotkey | `[rubyHotkey]` as rubyHotkey<br>`[rubyHotkeyScope]` | **RubyHotkey**<br>`rubyHotkey: string = required`<br>`rubyHotkeyIn: string = RUBY_GLOBAL_SCOPE`<br>**RubyHotkeyScope**<br>`rubyHotkeyScope: string = required`<br>`rubyHotkeyScopeModal: boolean = true` | `<button rubyButton rubyHotkey="mod+enter">Send</button>` |
| Fuse | `ruby-fuse` | `items: readonly ElementInput[] \| string = []`<br>`on: readonly boolean[] \| string \| null = null`<br>`paint: 'float' \| 'control' \| 'quiet' \| 'primary' \| 'well' \| 'tint' \| 'none' = 'control'`<br>`orientation: 'auto' \| 'horizontal' \| 'vertical' = 'auto'`<br>`maxGap: number = Infinity`<br>`seam: boolean = false`<br>`origin: 'centre' \| 'start' = 'centre'`<br>`duration: number = RUBY_DURATION.move` | `<ruby-fuse [items]="items()" [on]="picked()" />` |

## Actions

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Button | `button[rubyButton], a[rubyButton]` as rubyButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`variant: 'primary' \| 'secondary' \| 'float' \| 'ghost' \| 'danger' = 'secondary'`<br>`type: 'button' \| 'submit' \| 'reset' = 'button'`<br>`icon: RubyIconData \| null = null`<br>`iconEnd: RubyIconData \| null = null`<br>from primitive: disabled, loading | `<button rubyButton variant="primary" [loading]="saving()">Save</button>` |
| Icon button | `button[rubyIconButton], a[rubyIconButton]` as rubyIconButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`type: 'button' \| 'submit' \| 'reset' = 'button'`<br>`variant: 'primary' \| 'secondary' \| 'float' \| 'ghost' \| 'danger' = 'ghost'`<br>`icon: RubyIconData = required`<br>`aria-label: string = required`<br>`round: boolean = false`<br>from primitive: disabled, loading | `<button rubyIconButton [icon]="rubyCopy" aria-label="Copy link"></button>` |
| Split button | `ruby-split-button` | `variant: 'primary' \| 'secondary' = 'primary'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`disabled: boolean = false`<br>`menu: NgpOverlayContent<unknown> = required`<br>`placement: NgpPlacement = 'bottom-end'`<br>`menuLabel: string = 'More options'`<br>`(action): void` | `<ruby-split-button variant="primary" [menu]="more" (action)="deploy()">Deploy</ruby-split-button>` |
| Button group | `ruby-button-group` | `variant: 'primary' \| 'secondary' = 'secondary'` | `<ruby-button-group aria-label="Alignment">` |
| Toggle button | `button[rubyToggleButton]` as rubyToggleButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`icon: RubyIconData \| null = null`<br>`iconOn: RubyIconData \| null = null`<br>`iconOnly: boolean = false`<br>from primitive: selected, disabled<br>`(selectedChange): boolean` | `<button rubyToggleButton [(selected)]="bold" [icon]="rubyBold" aria-label="Bold"></button>` |
| Copy button | `button[rubyCopyButton]` as rubyCopyButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`value: string = required`<br>`variant: 'ghost' \| 'secondary' \| null = null`<br>`announce: string = 'Copied'`<br>`copiedLabel: string = 'Copied'`<br>`(copiedChange): boolean`<br>from primitive: disabled | `<button rubyCopyButton [value]="url" aria-label="Copy link"></button>` |
| Toolbar | `ruby-toolbar`<br>`[rubyToolbarItem]`<br>`ruby-toolbar-group`<br>`button[rubyToolbarToggle]` as rubyToolbarToggle | **RubyToolbar**<br>`surface: 'well' \| 'none' = 'well'`<br>`tooltips: boolean = false`<br>from primitive: orientation<br>**RubyToolbarItem**<br>from primitive: rubyToolbarItemDisabled<br>**RubyToolbarGroup**<br>`type: 'single' \| 'multiple' = 'single'`<br>`[(value)]: T[] = []`<br>`disabled: boolean = false`<br>**RubyToolbarToggle**<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`icon: RubyIconData \| null = null`<br>`iconOn: RubyIconData \| null = null`<br>`iconOnly: boolean = false`<br>from primitive: rubyToolbarToggle, disabled | `<ruby-toolbar aria-label="Format">` |
| Link | `a[rubyLink]` | `target: string \| null = null`<br>`rel: string \| null = null`<br>`external: boolean = false` | `<a rubyLink href="/changelog">Changelog</a>` |
| Hold-to-confirm button | `button[rubyHoldButton]` as rubyHoldButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`duration: number = 1200`<br>`icon: RubyIconData \| null = null`<br>`confirmLabel: string = 'Confirm'`<br>`(confirm): void`<br>from primitive: disabled | `<button rubyHoldButton [icon]="rubyTrash2" (confirm)="delete()">Delete</button>` |
| Floating action button | `button[rubyFab]` | `icon: RubyIconData = required`<br>`scrollTarget: HTMLElement \| null = null`<br>`[(tucked)]: boolean = false`<br>from primitive: disabled | `<button rubyFab [icon]="rubyPencil" [scrollTarget]="feed">Compose</button>` |

## Form controls

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Autocomplete | `ruby-autocomplete` | `disabled: boolean = false`<br>`(touch): void`<br>`options: readonly RubyAutocompleteOption[] = []`<br>`[(value)]: string = ''`<br>`placeholder: string = 'Type to search'`<br>`aria-label: string \| undefined = undefined`<br>`icon: RubyIconData \| null = null`<br>`loading: boolean = false`<br>`filter: boolean = true`<br>`openOnFocus: boolean = true`<br>`clearable: boolean = true`<br>`emptyText: string \| null = null`<br>`(picked): RubyPickOption<string>`<br>`(submitted): string` | `<ruby-autocomplete [options]="cities" [(value)]="city" placeholder="City or airport" aria-label="City" />` |
| Form field | `ruby-form-field`<br>`[rubyLabel]`<br>`[rubyDescription]`<br>`[rubyError]` | **RubyFormField**<br>`orientation: 'vertical' \| 'horizontal' = 'vertical'`<br>**RubyLabel**<br>from primitive: id<br>**RubyDescription**<br>from primitive: id<br>**RubyError**<br>from primitive: id, rubyError | `<ruby-form-field><label rubyLabel>Name</label><ruby-field><input rubyInput /></ruby-field><p rubyError="required">Required</p></ruby-form-field>` |
| Field (text input, textarea) | `ruby-field`<br>`input[rubyInput]`<br>`textarea[rubyTextarea]`<br>`select[rubyNativeSelect]` | **RubyField**<br>`variant: 'well' \| 'floating' = 'well'`<br>**RubyInput**<br>from primitive: id, disabled<br>**RubyTextarea**<br>from primitive: id, disabled<br>**RubyNativeSelect**<br>from primitive: id | `<ruby-field variant="floating"><input rubyInput placeholder="Email" /></ruby-field>` |
| Search field | `ruby-field[rubySearch]`<br>`button[rubySearchClear]` | **RubySearch**<br>`rubySearch: string = ''`<br>**RubySearchClear**<br>`aria-label: string = 'Clear search'` | `<ruby-field rubySearch="mod+k"><input rubyInput type="search" /><button rubySearchClear></button></ruby-field>` |
| Password field | `ruby-field[rubyPassword]`<br>`input[rubyPasswordInput]`<br>`button[rubyPasswordToggle]`<br>`ruby-password-strength` | **RubyPassword**<br>from primitive: visible, defaultVisible<br>`(visibleChange): boolean`<br>**RubyPasswordInput**<br>from primitive: id, disabled<br>**RubyPasswordStrength**<br>`value: string \| null \| undefined = ''`<br>`minLength: number = 12` | `<ruby-field rubyPassword><input rubyPasswordInput /><button rubyPasswordToggle></button></ruby-field>` |
| Number field | `ruby-number-field` | `id = uniqueId('ruby-number-field')`<br>`[(value)]: number \| null = null`<br>`min: number = -Infinity`<br>`max: number = Infinity`<br>`step: number = 1`<br>`largeStep: number = 10`<br>`disabled: boolean = false`<br>`readonly: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`buttons: 'split' \| 'start' \| 'end' = 'split'`<br>`placeholder: string = ''`<br>`aria-label: string \| null = null`<br>`decreaseLabel: string = 'Decrease'`<br>`increaseLabel: string = 'Increase'` | `<ruby-number-field [(value)]="seats" [min]="1" [max]="50" aria-label="Seats" />` |
| OTP input | `ruby-otp` | `[(value)]: string = ''`<br>`length: number = 6`<br>`group: number \| undefined = undefined`<br>`pattern: string = '[0-9]'`<br>`inputMode: NgpInputOtpInputMode = –`<br>`placeholder: string = ''`<br>`disabled: boolean = false`<br>`invalid: boolean = false`<br>`busy: boolean = false`<br>`aria-label: string = 'One-time code'`<br>`(complete): string` | `<ruby-otp [(value)]="code" (complete)="verify($event)" aria-label="Verification code" />` |
| Checkbox | `ruby-checkbox` | `disabled: boolean = false`<br>`(touch): void`<br>`[(checked)]: boolean = false`<br>`[(indeterminate)]: boolean = false`<br>`required: boolean = false` | `<ruby-checkbox [(checked)]="terms">Accept terms</ruby-checkbox>` |
| Radio group | `ruby-radio-group`<br>`ruby-radio` | **RubyRadioGroup**<br>`disabled: boolean = false`<br>`(touch): void`<br>`[(value)]: T \| null = null`<br>`orientation: NgpOrientation = 'vertical'`<br>**RubyRadio**<br>from primitive: value, disabled | `<ruby-radio-group [(value)]="plan" aria-label="Plan">` |
| Switch | `ruby-switch` | `disabled: boolean = false`<br>`(touch): void`<br>`[(checked)]: boolean = false`<br>`required: boolean = false` | `<ruby-switch [(checked)]="autoDeploy">Auto-deploy</ruby-switch>` |
| Segmented control | `ruby-segmented` | `disabled: boolean = false`<br>`(touch): void`<br>`[(value)]: T \| null = null` | `<ruby-segmented [(value)]="range" aria-label="Range">` |
| Toggle group | `ruby-toggle-group`<br>`[rubyToggle]` as rubyToggle | **RubyToggleGroup**<br>`disabled: boolean = false`<br>`(touch): void`<br>`[(value)]: T[] = []`<br>**RubyToggle**<br>from primitive: rubyToggle, disabled | `<ruby-toggle-group [(value)]="marks" aria-label="Format">` |
| Slider | `ruby-slider`<br>`ruby-range-slider` | **RubySlider**<br>`disabled: boolean = false`<br>`(touch): void`<br>`(valueCommit): T`<br>`min: number = 0`<br>`max: number = 100`<br>`step: number = 1`<br>`label: string = –`<br>`valueText: (value: number) => string = –`<br>`[(value)]: number = 0`<br>**RubyRangeSlider**<br>`disabled: boolean = false`<br>`(touch): void`<br>`(valueCommit): T`<br>`min: number = 0`<br>`max: number = 100`<br>`step: number = 1`<br>`label: string = –`<br>`valueText: (value: number) => string = –`<br>`[(value)]: [number, number] = [0, 100]` | `<ruby-slider [(value)]="volume" label="Volume" />` |
| Rating | `ruby-rating` | `disabled: boolean = false`<br>`(touch): void`<br>`[(value)]: number = 0`<br>`count: number = 5`<br>`readonly: boolean = false` | `<ruby-rating [(value)]="score" aria-label="Rating" />` |
| File upload | `ruby-dropzone`<br>`ruby-file-list`<br>`ruby-file-item` | **RubyDropzone**<br>`accept: string \| string[] = –`<br>`multiple: boolean = false`<br>`maxFileSize: number \| undefined = undefined`<br>`disabled: boolean = false`<br>`variant: 'well' \| 'row' = 'well'`<br>`label: string = 'Drop files or browse'`<br>`(selected): FileList \| null`<br>`(rejected): NgpFileRejection[]`<br>**RubyFileItem**<br>`name: string = required`<br>`size: number = –`<br>`progress: number \| null = null`<br>`error: string \| null = null`<br>`(remove): void` | `<ruby-dropzone multiple accept="image/*" (selected)="add($event)" />` |
| Fieldset | `ruby-fieldset` | `legend: string = required`<br>`hint: string = –`<br>`disabled: boolean = false` | `<ruby-fieldset legend="Profile" hint="Shown on your public page.">` |
| Tag input | `ruby-tag-input` | `disabled: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`[(value)]: string[] = []`<br>`suggestions: readonly string[] = []`<br>`placeholder: string = 'Add tag'` | `<ruby-tag-input [(value)]="tags" [suggestions]="known" placeholder="Add tag" aria-label="Tags" />` |
| Smooth caret | `input[rubySmoothCaret]` | – | `<label class="field"><input rubySmoothCaret /></label>` |

## Pickers

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Listbox | `ruby-listbox`<br>`[rubyOption]:not(ng-template)` | **RubyListbox**<br>`options: readonly RubyPickOption<T>[] = []`<br>`look: 'thumb' \| 'pill' = 'thumb'`<br>`bare: boolean = false`<br>from primitive: id, value, mode, disabled, compareWith<br>`(valueChange): T[]`<br>**RubyOption**<br>`value: T = required`<br>`disabled: boolean = false` | `<ruby-listbox [options]="people" [(value)]="picked" aria-label="Assignee" />` |
| Select | `ruby-select`<br>`ng-template[rubyOption]` | **RubySelect**<br>`disabled: boolean = false`<br>`(touch): void`<br>`options: readonly RubyPickOption<T>[] = required`<br>`[(value)]: T \| undefined = undefined`<br>`compareWith: (a: T \| undefined, b: T \| undefined) => boolean = Object.is`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`[(open)]: boolean = false`<br>`look: 'field' \| 'quiet' = 'field'`<br>`label: string = –`<br>`placeholder: string = 'Select'`<br>`search: boolean = false`<br>`searchPlaceholder: string = 'Search'`<br>`loading: boolean = false` | `<ruby-select [options]="statuses" [(value)]="status" placeholder="Status" aria-label="Status" />` |
| Combobox | `ruby-combobox` | `disabled: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`id = uniqueId('ruby-combobox')`<br>`emptyText: string \| null = null`<br>`filter: boolean = true`<br>`(queryChange): string`<br>`compareWith: (a: T \| undefined, b: T \| undefined) => boolean = Object.is`<br>`options: readonly RubyPickOption<T>[] = required`<br>`[(value)]: T \| undefined = undefined`<br>`placeholder: string = 'Search'`<br>`loading: boolean = false` | `<ruby-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />` |
| Multi-select | `ruby-multi-select` | `disabled: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`id = uniqueId('ruby-multi-select')`<br>`emptyText: string \| null = null`<br>`filter: boolean = true`<br>`(queryChange): string`<br>`compareWith: (a: T \| undefined, b: T \| undefined) => boolean = Object.is`<br>`options: readonly RubyPickOption<T>[] = required`<br>`[(value)]: T[] = []`<br>`look: 'chips' \| 'count' = 'chips'`<br>`placeholder: string = 'Add'`<br>`loading: boolean = false` | `<ruby-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />` |
| Calendar | `ruby-calendar`<br>`ruby-range-calendar` | **RubyCalendar**<br>`view: 'month' \| 'week' = 'month'`<br>`bare: boolean = false`<br>`autofocus: boolean = false`<br>from primitive: date, min, max, disabled, dateDisabled, focusedDate, firstDayOfWeek<br>`(dateChange): T \| undefined`<br>`(focusedDateChange): T`<br>**RubyRangeCalendar**<br>`bare: boolean = false`<br>`autofocus: boolean = false`<br>from primitive: startDate, endDate, min, max, disabled, dateDisabled, focusedDate, firstDayOfWeek<br>`(startDateChange): T \| undefined`<br>`(endDateChange): T \| undefined`<br>`(focusedDateChange): T` | `<ruby-calendar [(date)]="due" />` |
| Date picker | `ruby-date-picker` | `disabled: boolean = false`<br>`(touch): void`<br>`[(date)]: Date \| undefined = undefined`<br>`look: 'presets' \| 'field' \| 'segments' = 'presets'`<br>`placement: NgpPlacement = –`<br>`placeholder: string = 'Pick a date'`<br>`aria-label: string \| undefined = undefined`<br>`min: Date = –`<br>`max: Date = –`<br>`dateDisabled: (date: Date) => boolean = () => false`<br>`firstDayOfWeek: number (1 Monday … 7 Sunday) = 1 (Monday, or the app's provideRuby dates or provideDatePickerConfig)`<br>`presets: readonly RubyDatePreset[] = –` | `<ruby-date-picker [(date)]="due" aria-label="Due date" />` |
| Date range picker | `ruby-date-range-picker` | `disabled: boolean = false`<br>`(touch): void`<br>`[(start)]: Date \| undefined = undefined`<br>`[(end)]: Date \| undefined = undefined`<br>`look: 'presets' \| 'field' = 'presets'`<br>`placement: NgpPlacement = 'bottom-start'`<br>`placeholder: string = 'Pick dates'`<br>`aria-label: string \| undefined = undefined`<br>`min: Date = –`<br>`max: Date = –`<br>`dateDisabled: (date: Date) => boolean = () => false`<br>`firstDayOfWeek: number (1 Monday … 7 Sunday) = 1 (Monday, or the app's provideRuby dates or provideDatePickerConfig)`<br>`presets: readonly RubyRangePreset[] = –` | `<ruby-date-range-picker [(start)]="from" [(end)]="to" aria-label="Dates" />` |
| Time field | `ruby-time-field` | `disabled: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`[(value)]: string \| null = null`<br>`hour12: boolean = false (or the app's provideRuby dates.hour12)` | `<ruby-time-field [(value)]="start" aria-label="Start time" />` |
| Color picker | `ruby-color-picker` | `disabled: boolean = false`<br>`(touch): void`<br>`[(value)]: string = this.empty`<br>`look: 'popover' \| 'inline' \| 'swatches' = 'popover'`<br>`placement: NgpPlacement = 'bottom-start'`<br>`swatches: readonly string[] = SWATCHES` | `<ruby-color-picker [(value)]="tint" />` |
| Option list (internal parts) | `ruby-option-list`<br>`ruby-option-content`<br>`ruby-option-empty`<br>`ruby-segments`<br>`ruby-range-band`<br>`[rubyPickFloat]`<br>`ruby-calendar-month`<br>`[rubyCalendarRow]` | **RubyOptionList**<br>`active: string \| null \| undefined = null`<br>`look: 'pill' \| 'thumb' = 'pill'`<br>`multiple: boolean = false`<br>`quiet: boolean = false`<br>`rest: string \| null = null`<br>`(activate): string`<br>**RubyOptionContent**<br>`row: RubyOptionTemplate = –`<br>`option: RubyPickOption<unknown> = required`<br>`selected: boolean = false`<br>`query: string = ''`<br>**RubyOptionEmpty**<br>`text: string \| null = null`<br>**RubySegments**<br>`specs: readonly RubySegmentSpec[] = required`<br>`[(values)]: (number \| null)[] = required`<br>`look: 'tint' \| 'thumb' = 'tint'`<br>`disabled: boolean = false`<br>**RubyRangeBand**<br>`rows: readonly RubyRangeRow[] = required`<br>**RubyPickFloat**<br>`rubyPickFloat: HTMLElement \| null \| undefined = null`<br>**RubyCalendarMonth**<br>`view: 'month' \| 'week' = 'month'`<br>`autofocus: boolean = false` | `<ruby-option-list [active]="activeId()" (activate)="activateById($event)">` |

## Overlays

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Popover | `[rubyPopoverTrigger]` as rubyPopoverTrigger<br>`ruby-popover` | **RubyPopoverTrigger**<br>from primitive: rubyPopoverTrigger, rubyPopoverTriggerPlacement, rubyPopoverTriggerOffset, rubyPopoverTriggerDisabled, rubyPopoverTriggerShowDelay, rubyPopoverTriggerHideDelay, rubyPopoverTriggerContext, rubyPopoverTriggerAnchor, rubyPopoverTriggerContainer, rubyPopoverTriggerFlip, rubyPopoverTriggerShift, rubyPopoverTriggerCloseOnEscape, rubyPopoverTriggerCloseOnOutsideClick, rubyPopoverTriggerModal, rubyPopoverTriggerKeepMounted, rubyPopoverTriggerScrollBehavior, rubyPopoverTriggerTrackPosition, rubyPopoverTriggerCooldown<br>`(rubyPopoverTriggerOpenChange): boolean` | `<button [rubyPopoverTrigger]="panel" rubyPopoverTriggerPlacement="bottom">Share</button>` |
| Tooltip | `[rubyTooltip]` as rubyTooltip<br>`ruby-tooltip` | **RubyTooltipTrigger**<br>`rubyTooltipDisabled: boolean = false`<br>`rubyTooltip: string = required`<br>`rubyTooltipKbd: string = ''`<br>`rubyTooltipDescription: string = ''`<br>`(rubyTooltipOpenChange): boolean`<br>from primitive: rubyTooltipPlacement, rubyTooltipShowDelay, rubyTooltipHideDelay, rubyTooltipOffset, rubyTooltipAnchor, rubyTooltipContainer, rubyTooltipShowOnOverflow, rubyTooltipFlip, rubyTooltipShift, rubyTooltipTrackPosition, rubyTooltipScrollBehavior, rubyTooltipCooldown, rubyTooltipHoverableContent | `<button rubyButton [rubyTooltip]="'Save'" rubyTooltipKbd="mod+s">Save</button>` |
| Menu | `ruby-menubar`<br>`[rubyMenuGroup]`<br>`[rubyMenuLabel]`<br>`[rubyMenuTrigger]` as rubyMenuTrigger<br>`[rubySubmenuTrigger]`<br>`ruby-menu`<br>`[rubyMenuItem]`<br>`[rubyMenuItemCheckbox]`<br>`[rubyMenuItemRadioGroup]`<br>`[rubyMenuItemRadio]` | **RubyMenubar**<br>from primitive: siblingTracking<br>**RubyMenuLabel**<br>`id = uniqueId('ruby-menu-label')`<br>**RubyMenuTrigger**<br>`(rubyMenuTriggerOpenChange): boolean`<br>from primitive: rubyMenuTrigger, rubyMenuTriggerPlacement, rubyMenuTriggerOffset, rubyMenuTriggerDisabled, rubyMenuTriggerContext, rubyMenuTriggerAnchor, rubyMenuTriggerContainer, rubyMenuTriggerFlip, rubyMenuTriggerShift, rubyMenuTriggerModal, rubyMenuTriggerScrollBehavior, rubyMenuTriggerCooldown, rubyMenuTriggerOpenTriggers, rubyMenuTriggerShowDelay, rubyMenuTriggerHideDelay<br>**RubySubmenuTrigger**<br>`rubySubmenuTriggerPlacement: NgpPlacement = 'right-start'`<br>from primitive: rubySubmenuTrigger<br>**RubyMenuItem**<br>`danger: boolean = false`<br>`disabled: boolean = false`<br>`closeOnSelect: boolean = false for dialog triggers, true otherwise`<br>**RubyMenuItemCheckbox**<br>from primitive: checked, disabled<br>`(checkedChange): boolean`<br>**RubyMenuItemRadioGroup**<br>from primitive: value<br>`(valueChange): string`<br>**RubyMenuItemRadio**<br>from primitive: value, disabled | – |
| Context menu | `[rubyContextMenuTrigger]` as rubyContextMenuTrigger<br>`ruby-context-menu` | **RubyContextMenuTrigger**<br>`(rubyContextMenuTriggerOpenChange): boolean`<br>from primitive: rubyContextMenuTrigger, rubyContextMenuTriggerDisabled, rubyContextMenuTriggerContext, rubyContextMenuTriggerContainer, rubyContextMenuTriggerOffset, rubyContextMenuTriggerFlip, rubyContextMenuTriggerShift, rubyContextMenuTriggerScrollBehavior | `<div [rubyContextMenuTrigger]="menu">…</div>` |
| Dialog and alert dialog | `[rubyDialogTrigger]` as rubyDialogTrigger<br>`ruby-dialog`<br>`[rubyDialogTitle]`<br>`[rubyDialogDescription]`<br>`[rubyDialogActions]`<br>`[rubyDialogClose]` | **RubyDialogTrigger**<br>`rubyDialogTrigger: TemplateRef<NgpDialogContext> = required`<br>`rubyDialogTriggerCloseOnOutsideClick: boolean = true`<br>`rubyDialogTriggerCloseOnEscape: NgpDismissGuard<KeyboardEvent> = true`<br>`(rubyDialogTriggerOpened): void`<br>`(rubyDialogTriggerClosed): R \| undefined`<br>**RubyDialog**<br>`tone: 'neutral' \| 'danger' = 'neutral'`<br>from primitive: role<br>**RubyDialogClose**<br>`rubyDialogClose: unknown = undefined` | `<button [rubyDialogTrigger]="confirm">Delete</button>` |
| Drawer | `ruby-drawer` | `side: 'bottom' \| 'top' \| 'right' \| 'left' \| 'start' \| 'end' = 'bottom'`<br>`snapPoints: readonly number[] = [1]`<br>`[(snap)]: number = 0`<br>`dismissible: boolean = true`<br>`handleOnly: boolean = false`<br>`label: string = –` | `<ng-template #sheet><ruby-drawer [snapPoints]="[0.5, 1]">…</ruby-drawer></ng-template>` |
| Hover card | `[rubyHoverCardTrigger]` as rubyHoverCardTrigger<br>`ruby-hover-card` | **RubyHoverCardTrigger**<br>from primitive: rubyHoverCardTrigger, rubyHoverCardTriggerPlacement, rubyHoverCardTriggerOffset, rubyHoverCardTriggerAnchor, rubyHoverCardTriggerContainer, rubyHoverCardTriggerDisabled, rubyHoverCardTriggerShowDelay, rubyHoverCardTriggerHideDelay, rubyHoverCardTriggerFlip, rubyHoverCardTriggerShift, rubyHoverCardTriggerScrollBehavior, rubyHoverCardTriggerCooldown, rubyHoverCardTriggerContext<br>`(rubyHoverCardTriggerOpenChange): boolean`<br>**RubyHoverCard**<br>`arrow: boolean = true` | `<a href="…" [rubyHoverCardTrigger]="card">@reazn</a>` |
| Toast card | `ruby-toast-card`<br>`ruby-toast` | **RubyToastCard**<br>`status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' \| 'loading' = 'neutral'`<br>`heading: string = required`<br>`description: string = –`<br>`actionLabel: string = –`<br>`closable: boolean = false`<br>`(action): void`<br>`(dismiss): void` | `<ruby-toast-card status="success" heading="Link copied" />` |

## Navigation

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Tabs (joined, pill) | `ruby-tabs`<br>`ruby-tab-list`<br>`[rubyTab]`<br>`[rubyTabPanel]` | **RubyTabs**<br>`variant: 'well' \| 'pill' \| 'ghost' = 'well'`<br>`fill: boolean = false`<br>from primitive: value, activateOnFocus, orientation, wrap<br>`(valueChange): string \| undefined`<br>**RubyTab**<br>from primitive: value, disabled<br>**RubyTabPanel**<br>from primitive: value | `<ruby-tabs [(value)]="tab">` |
| Navigation menu | `ruby-nav-menu`<br>`ruby-nav-item`<br>`ng-template[rubyNavContent]`<br>`[rubyNavLink]`<br>`[rubyNavScope]` as rubyNavScope | **RubyNavMenu**<br>`variant: 'slide' \| 'morph' = 'slide'`<br>from primitive: value, showDelay, hideDelay<br>`(valueChange): string \| null`<br>**RubyNavItem**<br>`label: string = required`<br>`value: string = –`<br>`href: string = –`<br>`current: boolean = false`<br>`disabled: boolean = false`<br>**RubyNavLink**<br>from primitive: current<br>**RubyNavScope**<br>`rubyNavScope: RubyNavItem \| null = required` | `<ruby-nav-menu aria-label="Main">` |
| Sidebar | `ruby-sidebar`<br>`ruby-sidebar-section`<br>`a[rubySidebarItem], button[rubySidebarItem]`<br>`button[rubySidebarItemAction]`<br>`[rubySidebarTrigger]` | **RubySidebar**<br>`[(collapsed)]: boolean = false`<br>`side: 'start' \| 'end' \| 'left' \| 'right' = 'start'`<br>`collapseMode: 'rail' \| 'offscreen' = 'rail'`<br>`persist: string = ''`<br>`shortcut: string = ''`<br>`collapsible: boolean = true`<br>`label: string = 'Sidebar'`<br>`query: string = ''`<br>`mobile: 'drawer' \| 'rail' = 'drawer'`<br>`scroll: 'panel' \| 'page' = 'panel'`<br>`[(open)]: boolean = false`<br>**RubySidebarSection**<br>`label: string = –`<br>`[(open)]: boolean = true`<br>**RubySidebarItem**<br>`label: string = required`<br>`keywords: readonly string[] = []`<br>`icon: RubyIconData = –`<br>`badge: string \| number = –`<br>`active: boolean = false`<br>from primitive: label | `<ruby-sidebar [(collapsed)]="collapsed">` |
| Breadcrumbs | `ruby-breadcrumbs` | `items: readonly RubyCrumb[] = required`<br>`max: number = 4`<br>`label: string = 'Breadcrumb'`<br>`(navigate): RubyCrumb` | `<ruby-breadcrumbs [items]="[{ label: 'Home', href: '/' }, { label: 'Projects', href: '/p' }, { label: 'Ruby' }]" />` |
| Pagination | `ruby-pagination` | `size: number = 7`<br>`edges: boolean = false`<br>`hrefFor: (page: number) => string \| null = –`<br>`label: string = 'Pagination'`<br>from primitive: page, pageCount, disabled<br>`(pageChange): number` | `<ruby-pagination [(page)]="page" [pageCount]="12" />` |
| Stepper | `ruby-stepper`<br>`ruby-step` | **RubyStepper**<br>`label: string = 'Steps'`<br>`controls: boolean = true`<br>`backLabel: string = 'Back'`<br>`nextLabel: string = 'Continue'`<br>`finishLabel: string = 'Finish'`<br>`(finish): void`<br>`(blocked): number`<br>`linear: boolean = –`<br>`selectedIndex: number = –`<br>`selected: CdkStep \| undefined = –`<br>`orientation: StepperOrientation = –`<br>`(selectionChange): StepperSelectionEvent`<br>`(selectedIndexChange): number`<br>**RubyStep**<br>`stepControl: StepControl = –`<br>`label: string = –`<br>`errorMessage: string = –`<br>`aria-label: string = –`<br>`aria-labelledby: string = –`<br>`state: StepState = –`<br>`editable: boolean = –`<br>`optional: boolean = –`<br>`completed: boolean = –`<br>`hasError: boolean = –`<br>`(interacted): CdkStep` | `<ruby-stepper (finish)="save()">` |
| Step track | `ruby-step-track` | `steps: readonly RubyStepTrackStep[] = required` | `<ruby-step-track [steps]="[{ state: 'done' }, { state: 'current' }, { state: 'next' }]" />` |
| Table of contents | `ruby-toc` | `items: readonly RubyTocItem[] = required`<br>`scrollRoot: HTMLElement \| null = null`<br>`label: string = 'On this page'`<br>`look: 'thumb' \| 'progress' = 'thumb'` | `<ruby-toc [items]="sections" [scrollRoot]="article" />` |

## Disclosure and lists

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Collapsible | `[rubyCollapsible], ruby-collapsible`<br>`[rubyCollapsibleTrigger]`<br>`ruby-collapsible-content, [rubyCollapsibleContent]` | **RubyCollapsible**<br>from primitive: open, defaultOpen, disabled<br>`(openChange): boolean` | `<div rubyCollapsible [(open)]="open">` |
| Accordion | `ruby-accordion`<br>`ruby-accordion-item`<br>`ng-template[rubyAccordionTitle]`<br>`ng-template[rubyAccordionBody]` | **RubyAccordion**<br>`look: 'stack' \| 'tray' = 'stack'`<br>`bodyAlign: 'start' \| 'title' = 'start'`<br>from primitive: type, value, collapsible, disabled<br>`(valueChange): T \| T[] \| null`<br>**RubyAccordionItem**<br>`title: string = ''`<br>`keepMounted: boolean = true`<br>`icon: RubyIconData = –`<br>`level: number = 3`<br>from primitive: value, disabled | `<ruby-accordion look="stack" [(value)]="open">` |
| List | `ruby-list`<br>`[rubyListItem], ruby-list-item` | **RubyList**<br>`look: 'plain' \| 'tray' = 'plain'`<br>**RubyListItem**<br>`selected: boolean = false` | `<ruby-list look="tray">` |
| Tree | `ruby-tree` | `nodeKey: (node: RubyTreeNode) => unknown = (node) => node`<br>`nodes: readonly RubyTreeNode[] = required`<br>`aria-label: string = ''`<br>`[(selected)]: RubyTreeNode \| null = null` | `<ruby-tree [nodes]="files" [(selected)]="file" aria-label="Files" />` |
| Virtual list | `ruby-virtual-list`<br>`ng-template[rubyVirtualItem]` | **RubyVirtualList**<br>`items: readonly T[] = required`<br>`itemSize: number = 36`<br>`look: 'well' \| 'lines' = 'well'`<br>`trackBy: (index: number, item: T) => unknown = (i) => i`<br>from primitive: loading, rubySkeletonDelay, rubySkeletonMinDuration, rubySkeletonFrom | `<ruby-virtual-list [items]="logs" [itemSize]="36">` |
| Sortable list | `ruby-sortable-list`<br>`ng-template[rubySortableItem]` | **RubySortableList**<br>`[(items)]: T[] = required`<br>`(transfer): { item: T; from: number; to: number }`<br>`look: 'cards' \| 'rows' = 'cards'`<br>`label: (item: T) => string = (item) => String(item)` | `<ruby-sortable-list [(items)]="tasks" [label]="taskLabel">` |
| Description list | `ruby-description-list` | `layout: 'rows' \| 'tiles' = 'rows'`<br>`surface: 'well' \| 'none' = 'well'` | `<ruby-description-list>` |

## Data display

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Table | `ruby-table`<br>`ng-template[rubyCell]` | **RubyTable**<br>`data: readonly T[] = required`<br>`columns: readonly RubyColumn<T>[] = required`<br>`look: 'lines' \| 'panel' \| 'pills' = 'lines'`<br>`density: 'regular' \| 'compact' = –`<br>`narrow: 'scroll' \| 'stack' = 'scroll'`<br>`selectable: boolean = false`<br>`trackBy: (index: number, row: T) => unknown = (_, row) => row`<br>`rowKey: (row: T) => unknown = (row) => row`<br>`sortMode: 'client' \| 'server' = 'client'`<br>`(rowActivate): T`<br>`[(selection)]: readonly T[] = []`<br>`[(sort)]: RubySort \| null = null`<br>from primitive: loading, rubySkeletonDelay, rubySkeletonMinDuration, rubySkeletonFrom<br>**RubyCell**<br>`rubyCell: string = required` | `<ruby-table [data]="rows" [columns]="cols" selectable [(selection)]="picked" [(sort)]="sort">` |
| Badge | `ruby-badge` | `count: number \| undefined = undefined`<br>`max: number = 99`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'` | `<ruby-badge [count]="unread()" tone="accent" />` |
| Chip | `ruby-chip` | `variant: 'sunken' \| 'tint' = 'sunken'`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'`<br>`removable: boolean = false`<br>`removeLabel: string = 'Remove'`<br>`(removed): void` | `<ruby-chip variant="tint" tone="info" removable (removed)="drop(tag)">{{ tag }}</ruby-chip>` |
| Avatar | `ruby-avatar` | `referrerPolicy: ReferrerPolicy = –`<br>`crossOrigin: 'anonymous' \| 'use-credentials' = –`<br>`fallbackDelay: number = 0`<br>`(loadingStatus): NgpAvatarStatus`<br>`name: string = ''`<br>`src: string = –`<br>`label: string = –`<br>`size: number = 36`<br>`shape: 'circle' \| 'square' = 'circle'`<br>`status: 'online' \| 'away' \| 'busy' \| 'offline' \| null = null` | `<ruby-avatar name="Tess Ruby" src="/tess.jpg" status="online" />` |
| Avatar group | `ruby-avatar-group` | `referrerPolicy: ReferrerPolicy = –`<br>`crossOrigin: 'anonymous' \| 'use-credentials' = –`<br>`people: readonly RubyAvatarPerson[] = []`<br>`total: number = 0`<br>`size: number = 36` | `<ruby-avatar-group [people]="team.slice(0, 4)" [total]="team.length" [size]="32" />` |
| Progress | `ruby-progress` | `value: number \| null = null`<br>`min: number = 0`<br>`max: number = 100`<br>`variant: 'bar' \| 'ring' = 'bar'`<br>`size: number = 48`<br>`valueLabel: NgpProgressValueTextFn = (value, max, min) => `${Math.round((r…`<br>`showValue: boolean = false` | `<ruby-progress [value]="42" aria-label="Upload" />` |
| Meter | `ruby-meter` | `value: number = 0`<br>`min: number = 0`<br>`max: number = 100`<br>`warn: number \| undefined = undefined`<br>`danger: number \| undefined = undefined`<br>`variant: 'bar' \| 'gauge' = 'bar'`<br>`showValue: boolean = true` | `<ruby-meter [value]="used()" [max]="quota()" [warn]="quota() * 0.75" [danger]="quota() * 0.9" />` |
| Code block | `ruby-code-block`<br>`ruby-code-frame`<br>`[rubyCodeTokens]` | **RubyCodeBlock**<br>`code: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'ts'`<br>`filename: string = –`<br>`languageIcon: boolean = true`<br>`lineNumbers: boolean = true`<br>`copyable: boolean = true`<br>`maxLines: number = –`<br>**RubyCodeFrame**<br>`filename: string = –`<br>`copy: string = –`<br>`languageIcon: boolean = true`<br>**RubyCodeTokens**<br>`rubyCodeTokens: readonly RubyToken[] = required` | `<ruby-code-block lang="ts" filename="clamp.ts" [code]="source" />` |
| Diff view | `ruby-diff` | `diff: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'ts'`<br>`filename: string = –`<br>`languageIcon: boolean = true`<br>`view: 'unified' \| 'split' = 'unified'` | `<ruby-diff lang="ts" filename="clamp.ts" [diff]="patch" view="split" />` |
| Timeline | `ruby-timeline`<br>`ruby-timeline-item` | **RubyTimeline**<br>`look: 'badges' \| 'rail' = 'badges'`<br>from primitive: step, loading, rubySkeletonDelay, rubySkeletonMinDuration, rubySkeletonFrom<br>**RubyTimelineItem**<br>`time: RubyTimeInput = required`<br>`icon: RubyIconData = –` | `<ruby-timeline [loading]="!events()">` |
| Relative time | `rubyRelativeTime` | – | `{{ updatedAt \| rubyRelativeTime }}` |
| Sparkline | `ruby-sparkline` | `values: readonly (number \| null)[] = required`<br>`tone: 'accent' \| 'neutral' = 'accent'` | `<ruby-sparkline [values]="daily" aria-label="Tokens per day, up 12%" />` |
| Hover roster | `ruby-roster`<br>`ruby-letter-roll`<br>`[rubyAutoFit]` | **RubyRoster**<br>`people: readonly RubyRosterPerson[] = required`<br>`variant: 'display' \| 'tray' \| 'stack' = 'display'`<br>`label: string = ''`<br>`max: number = Infinity`<br>`(picked): RubyRosterPerson`<br>**RubyLetterRoll**<br>`text: string = required`<br>`direction: number = 1`<br>**RubyAutoFit**<br>`rubyAutoFit: string = required`<br>`rubyAutoFitMax: number = 44`<br>`rubyAutoFitMin: number = 18` | `<ruby-roster [people]="team" variant="stack" label="Design" [max]="5" (picked)="open($event)" />` |

## Layout and surfaces

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Surface and well | `[rubySurface]` | from primitive: shape, shapeTarget, rubySurface, paint | `<div rubySurface="-1">panel</div>` |
| Card and notch card | `ruby-card, [rubyCard]`<br>`[rubyCardAction]` | **RubyCard**<br>`layer: -1 \| 0 = -1`<br>`interactive: boolean = false`<br>`notch: 'top-left' \| 'top-right' \| 'bottom-right' \| 'bottom-left' = 'top-right'`<br>`notchTarget: HTMLElement \| null = null` | `<ruby-card>` |
| Stack, cluster, grid | `ruby-stack`<br>`ruby-cluster`<br>`ruby-grid` | **RubyStack**<br>`gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 4`<br>`align: 'stretch' \| 'start' \| 'center' \| 'end' = 'stretch'`<br>**RubyCluster**<br>`gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 3`<br>`align: 'start' \| 'center' \| 'end' \| 'baseline' = 'center'`<br>`justify: 'start' \| 'center' \| 'end' \| 'space-between' = 'start'`<br>**RubyGrid**<br>`gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 4`<br>`min: string = '240px'` | `<ruby-stack gap="5">…</ruby-stack>` |
| Separator | `ruby-separator` | from primitive: orientation | `<ruby-separator />` |
| Scroll area | `ruby-scroll-area` | `orientation: 'vertical' \| 'horizontal' \| 'both' = 'vertical'`<br>`edge: 'none' \| 'fade' \| 'blur' = 'fade'`<br>`focusable: boolean = true` | `<ruby-scroll-area style="height: 240px">…long content…</ruby-scroll-area>` |
| Scroll fade | `[rubyScrollFade]` as rubyScrollFade | `rubyScrollFade: 'x' \| 'y' = 'x'`<br>`rubyScrollFadeMask: boolean = true` | `<div class="scroller" rubyScrollFade="y">…</div>` |
| Aspect frame | `ruby-aspect-frame` | `ratio: string \| number = '7/5'`<br>from primitive: shape, shapeTarget | `<ruby-aspect-frame ratio="7/5"><img src="…" alt="…" /></ruby-aspect-frame>` |
| Section | `ruby-section`<br>`[rubyProse]` | **RubySection**<br>`heading: string = required`<br>`description: string = –`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`size: 'md' \| 'sm' = 'md'` | `<ruby-section heading="Billing" description="Plan, seats and invoices.">…</ruby-section>` |
| Lazy | `[rubyLazy]` | `rubyLazy: number = 0`<br>`rubyLazyKey: string = ''` | `<ng-container *rubyLazy>…</ng-container>` |
| Split pane | `ruby-split-pane` | `collapsible: boolean = false`<br>`[(collapsed)]: boolean = false`<br>`[(size)]: number = 50`<br>`orientation: 'horizontal' \| 'vertical' = 'horizontal'`<br>`min: number = 120`<br>`snaps: readonly number[] = []`<br>`ticks: 'start' \| 'end' \| 'none' = 'end'`<br>`aria-label: string = 'Resize panes'` | `<ruby-split-pane [(size)]="split" [min]="160" [snaps]="[25, 50, 75]">` |
| Shape clip | `[rubyShapeClip]` | – | `<figure rubyShape rubyLayer="1"><img rubyShapeClip src="…" alt="…" /></figure>` |

## Feedback and status

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Banner | `ruby-banner` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'info'`<br>`icon: RubyIconData = –`<br>`dismissible: boolean = false`<br>`[(open)]: boolean = true` | `<ruby-banner status="warning" dismissible>` |
| Inline alert | `ruby-alert` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'info'`<br>`icon: RubyIconData = –`<br>`variant: 'block' \| 'compact' = 'block'`<br>`heading: string = –` | `<ruby-alert status="warning" heading="Unsaved changes">Leaving now discards them.</ruby-alert>` |
| Spinner | `ruby-spinner` | `size: number = 16`<br>`label: string = 'Loading'` | `<ruby-spinner />` |
| Skeleton | `ruby-skeleton` | `shape: 'text' \| 'pill' \| 'card' \| 'circle' = 'text'` | `<ruby-skeleton shape="circle" />` |
| Auto skeleton | `[rubySkeleton]` as rubySkeleton | `rubySkeleton: boolean = false`<br>`rubySkeletonDelay: number = 150`<br>`rubySkeletonMinDuration: number = 400`<br>`rubySkeletonFrom: 'top' \| 'bottom' \| 'left' \| 'right' \| 'center' = 'top'` | `<section [rubySkeleton]="loading()">…</section>` |
| Status dot | `ruby-status-dot` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'`<br>`pulse: boolean = false`<br>`label: string = –` | `<ruby-status-dot status="success" /> Ready` |
| Empty state block | `ruby-empty-state` | `icon: RubyIconData = –`<br>`text: string = ''`<br>`heading: string = –`<br>`description: string = –`<br>`variant: 'badge' \| 'well' \| 'row' = 'well'` | `<ruby-empty-state [icon]="rubyInbox" text="No issues yet">` |

## Media

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Image | `ruby-image` | `referrerPolicy: ReferrerPolicy = –`<br>`crossOrigin: 'anonymous' \| 'use-credentials' = –`<br>`src: string = ''`<br>`alt: string = required`<br>`ratio: string \| number = '7/5'`<br>`lazy: boolean = true`<br>`(errored): Event` | `<ruby-image src="cover.jpg" alt="Dunes" ratio="7/5" />` |
| Video player | `ruby-video` | `referrerPolicy: ReferrerPolicy = –`<br>`crossOrigin: 'anonymous' \| 'use-credentials' = –`<br>`src: string = required`<br>`poster: string = ''`<br>`label: string = required`<br>`ratio: string \| number = '16/9'`<br>`loop: boolean = true` | `<ruby-video src="clip.webm" poster="clip.jpg" label="Product tour" ratio="16/10" />` |
| Carousel | `ruby-carousel`<br>`[rubySlide]` | **RubyCarousel**<br>`look: 'peek' \| 'deck' = 'peek'`<br>`label: string = required`<br>`[(index)]: number = 0`<br>`loop: boolean \| undefined = undefined`<br>`autoplay: number = 0` | `<ruby-carousel label="Projects" [(index)]="i">` |
| Lightbox | `[rubyLightbox]` as rubyLightbox<br>`[rubyLightboxGroup]`<br>`ruby-lightbox-view` | **RubyLightbox**<br>`rubyLightboxReferrerPolicy: ReferrerPolicy = ''`<br>`rubyLightboxCrossOrigin: 'anonymous' \| 'use-credentials' \| undefined = undefined`<br>`rubyLightbox: string = ''` | `<button rubyLightbox="full.jpg" aria-label="Open dunes"><ruby-image src="thumb.jpg" alt="Dunes" /></button>` |
| Compare slider | `ruby-compare`<br>`[rubyBefore]`<br>`[rubyAfter]` | **RubyCompare**<br>`label: string = 'Compare'`<br>`ratio: string \| number = '3/2'`<br>`[(value)]: number = 50` | `<ruby-compare [(value)]="split" label="Colour grade">` |
| Marquee | `ruby-marquee` | `look: 'strip' \| 'rail' \| 'tray' = 'strip'`<br>`speed: number = 40`<br>`reverse: boolean = false` | `<ruby-marquee speed="40"><span>Linear</span><span>Figma</span>…</ruby-marquee>` |
| Expand gallery | `ruby-expand-gallery` | `items: readonly RubyGalleryItem[] = required`<br>`orientation: 'auto' \| 'horizontal' \| 'vertical' = 'auto'`<br>`[(active)]: number = 0`<br>`(opened): RubyGalleryItem` | `<ruby-expand-gallery [items]="covers" (opened)="open($event)" />` |
| Slide-out player | `ruby-slide-out-player` | `[(playing)]: boolean = false`<br>`buttonPaint: 'primary' \| 'control' = 'primary'`<br>`progress: number = 0`<br>`time: string = ''` | `<ruby-slide-out-player [(playing)]="playing" [progress]="0.4" time="1:24" />` |

## AI

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Prompt composer | `ruby-prompt-composer` as rubyPromptComposer<br>`ruby-attachment` | **RubyPromptComposer**<br>`look: 'tray' \| 'pill' \| 'auto' = 'auto'`<br>`streaming: boolean = false`<br>`placeholder: string = 'Ask anything'`<br>`label: string = 'Prompt'`<br>`(stop): void`<br>`dictation: boolean = true`<br>`dictationLanguage: string = –`<br>`(attach): File[]`<br>`(send): string`<br>**RubyAttachment**<br>`name: string = required`<br>`(removed): void` | `<ruby-prompt-composer #composer [streaming]="busy()" (send)="ask($event)" (stop)="cancel()" (attach)="add($event)">` |
| Model picker | `ruby-model-picker` | `models: readonly RubyPickOption<M>[] = required`<br>`[(model)]: M \| null = null`<br>`efforts: readonly RubyPickOption<E>[] = []`<br>`[(effort)]: E \| null = null`<br>`label: string = 'Model'`<br>`placeholder: string = 'Model'`<br>`placement: NgpPlacement = 'top-start'` | `<ruby-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />` |
| Thread | `ruby-thread` as rubyThread | – | `<ruby-thread>` |
| Message | `ruby-message`<br>`ruby-message-actions`<br>`ruby-message-buttons` | **RubyMessage**<br>`from: 'user' \| 'assistant' = 'assistant'`<br>`streaming: boolean = false`<br>**RubyMessageActions**<br>`look: 'tray' \| 'quiet' = 'tray'`<br>`actions: readonly RubyMessageAction[] = ['copy', 'retry', 'rate']`<br>`text: string = ''`<br>`[(rating)]: 'up' \| 'down' \| null = null`<br>`(retry): void`<br>`(edit): void` | `<ruby-message from="assistant" [streaming]="busy()">` |
| Streaming text | `ruby-streaming-text` | `text: string = required`<br>`streaming: boolean = false` | `<ruby-streaming-text [text]="answer()" [streaming]="busy()" />` |
| Reasoning and tool call | `ruby-reasoning`<br>`ruby-tool-call` | **RubyReasoning**<br>`running: boolean = false`<br>`seconds: number = –`<br>`[(open)]: boolean = false`<br>**RubyToolCall**<br>`status: 'running' \| 'done' \| 'error' = 'running'` | `<ruby-reasoning [running]="thinking()">` |
| Suggestions | `ruby-suggestions`<br>`button[rubySuggestion]` | **RubySuggestions**<br>from primitive: step<br>**RubySuggestion**<br>from primitive: rubySuggestion | `<ruby-suggestions>` |

## Effects

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Sliding number | `ruby-sliding-number` | `value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`locale: string = inject(LOCALE_ID)`<br>`direction: number = –`<br>`max: number = –`<br>`announce: boolean = true`<br>`centered: boolean = false` | `<ruby-sliding-number [value]="credits()" [format]="{ style: 'currency', currency: 'EUR' }" />` |
| Text loop | `ruby-text-loop` | `words: readonly string[] = required`<br>`interval: number = 2600` | `<ruby-text-loop [words]="words" variant="blur" />` |
| Text shimmer | `[rubyTextShimmer]` | – | `<span rubyTextShimmer>Thinking</span>` |
| Text reveal | `ruby-text-reveal` | `text: string = required`<br>`step: number = 60` | `<ruby-text-reveal text="Components that feel tactile." />` |
| Text scramble | `ruby-text-scramble` | `text: string = required` | `<ruby-text-scramble [text]="title" variant="random" />` |
| Animate height | `[rubyAnimateHeight]` | – | `<div rubyAnimateHeight>@if (error()) { <p>{{ error() }}</p> }</div>` |
| Layout transition | `[rubyLayout]` | – | `<li rubyLayout="spring">…</li>` |
| View transitions | `[rubyRouteTransition]`<br>`[rubyTransitionName]` | **RubyRouteTransition**<br>`rubyRouteTransition: 'x' \| 'y' \| 'morph' = 'x' (or the app's provideRuby transitions.defaultAxis)`<br>**RubyTransitionName**<br>`rubyTransitionName: string = required` | `<main rubyRouteTransition><router-outlet /></main>` |
| Content swap | `ruby-content-swap` | `key: unknown = required`<br>`direction: number = 1`<br>`axis: 'x' \| 'y' = 'x'`<br>`distance: string = '12px'` | `<ruby-content-swap [key]="copied()" [direction]="0">` |
| In view and stagger | `[rubyInView]`<br>`[rubyStagger]` | **RubyStagger**<br>`rubyStaggerStep: number = 50`<br>`rubyStaggerTarget: string = ''` | `<section rubyInView>…</section>` |
| Tilt, spotlight, magnetic | `[rubyTilt]`<br>`[rubySpotlight]` | **RubyTilt**<br>`rubyTilt: number = 8` | `<div rubyTilt>…</div>` |
| Progressive blur | `ruby-progressive-blur` | `side: 'top' \| 'bottom' \| 'left' \| 'right' = 'bottom'`<br>`blur: number = 12` | `<div class="scroll-area"> … <ruby-progressive-blur side="bottom" /></div>` |

## Pixel effects

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Dither | `[rubyDither]` as rubyDither | `rubyDither: 'bayer2' \| 'bayer4' \| 'bayer8' \| 'blue-noise' \| 'floyd-steinberg' \| 'atkinson' = 'atkinson'`<br>`palette = ['--page', '--gray-600', '--ruby-700', '--fg']`<br>`pixel: number = 2`<br>`trigger: 'none' \| 'view' \| 'hover' \| 'scroll' = 'hover'` | `<figure rubyDither="atkinson" trigger="hover"><img src="…" alt="…" /></figure>` |
| ASCII | `[rubyAscii]` as rubyAscii | `rubyAscii: string = built-in ramp`<br>`cell: number = 9`<br>`color: string = 'sampled'`<br>`trigger: 'none' \| 'view' \| 'hover' = 'none'`<br>`pointer: boolean = true` | `<figure rubyAscii color="sampled" pointer><img src="…" alt="…" /></figure>` |
| Living ASCII | `[rubyLivingAscii]` | `rubyLivingAscii = 'ascii'`<br>`wind = 'auto'`<br>`sway: number = 1`<br>`pointer: boolean = true` | `<figure rubyLivingAscii wind="auto"><img src="…" alt="…" /></figure>` |
| ASCII art | `ruby-ascii-art` | `pattern: 'torus' \| 'noise' \| 'wave' = 'noise'`<br>`ramp: string = built-in ramp`<br>`cell: number = 10`<br>`color: string \| readonly string[] = ['--fg-3', '--ruby-900']`<br>`label: string = required` | `<ruby-ascii-art pattern="torus" label="Spinning ring" />` |
| Shaders | `[rubyPixelFx]` | `rubyPixelFx:  \| 'pixelate' \| 'halftone' \| 'crt' \| 'glitch' \| 'vhs' \| 'film' \| 'chromatic' \| 'bloom' \| 'duotone' \| 'thermal' \| 'xray' \| 'sketch' \| 'paint' \| 'led' \| 'hex' \| 'zoom' \| 'liquid' \| 'kaleidoscope' = 'halftone'`<br>`cell: number = 7`<br>`color: string = '--fg'`<br>`pointer: boolean = true`<br>`trigger: 'none' \| 'hover' \| 'scroll' = 'none'` | `<figure rubyPixelFx="halftone" trigger="scroll" pointer><img src="…" alt="…" /></figure>` |
| Video source | `ruby-pixel-playback` | `video: HTMLVideoElement = required` | – |
| Gradient | `canvas[rubyGradient]` | `colors: readonly string[] = page to ruby tokens`<br>`grain: number = 0.16`<br>`resolution: number \| undefined = undefined` | `<canvas rubyGradient></canvas>` |

## Page-level patterns

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Command menu | `ruby-command-menu` as rubyCommandMenu<br>`[rubyCommandTrigger]`<br>`[rubyCommandOption]` | **RubyCommandMenu**<br>`commands: readonly RubyCommand[] = required`<br>`placeholder: string = 'Search'`<br>`shortcut: string = ''`<br>`recents: number = 4`<br>`storageKey: string = 'ru-command-recent'`<br>`(ran): RubyCommand`<br>**RubyCommandTrigger**<br>`rubyCommandTrigger: RubyCommandMenu = required`<br>**RubyCommandOption**<br>`rubyCommandOption: RubyCommandHit = required` | `<ruby-command-menu #cmd [commands]="commands" shortcut="mod+k" />` |
| Settings | `ruby-settings-section`<br>`ruby-settings-row` | **RubySettingsSection**<br>`heading: string = required`<br>`description: string = –`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`loading: boolean = false`<br>**RubySettingsRow**<br>`label: string = required`<br>`description: string = –` | `<ruby-settings-section heading="Notifications" description="Where we reach you.">` |
| Save bar | `ruby-save-bar` | `dirty: boolean = false`<br>`saving: boolean = false`<br>`note: string = 'Unsaved changes'`<br>`confirmDiscard: boolean = true`<br>`(save): void`<br>`(discard): void` | `<ruby-save-bar [dirty]="dirty()" [saving]="saving()" (save)="save()" (discard)="discard()" />` |
| Theme and motion settings | `ruby-appearance-settings` | `look: 'tiles' \| 'compact' = 'tiles'` | `<ruby-appearance-settings look="compact" />` |
| Theme toggle | `button[rubyThemeToggle]` as rubyThemeToggle | from primitive: disabled | `<button rubyThemeToggle></button>` |

## Showpieces

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Hover expand gallery | `ruby-hover-expand-gallery` | `items: readonly RubyGalleryItem[] = required`<br>`[(active)]: number = 1` | `<ruby-hover-expand-gallery [items]="photos" />` |
| Preloaders | `ruby-counter-preloader` | `progress: number \| null = null`<br>`(done): void`<br>`variant: 'corner' \| 'ring' \| 'rise' = 'corner'` | `<ruby-counter-preloader [progress]="loaded()" (done)="ready.set(true)" />` |
| Cursor | `[rubyCursor]`<br>`ruby-cursor-layer`<br>`ruby-cursor-trail` | **RubyCursorTrail**<br>`variant: 'photo' \| 'icon' = 'photo'`<br>`images: readonly string[] = []`<br>`icons: readonly RubyIconData[] = []`<br>`max: number = 8` | `<section rubyCursor>` |
| Morphing popover | `ruby-morph-popover` | `variant: 'pill' \| 'corner' = 'pill'`<br>`label: string = required`<br>`icon: RubyIconData = required`<br>`[(open)]: boolean = false` | `<ruby-morph-popover label="Share" [icon]="rubyShare">…card content…</ruby-morph-popover>` |
| Morphing dialog | `ruby-morph-dialog` | `variant: 'stack' \| 'split' = 'stack'`<br>`src: string = required`<br>`title: string = required`<br>`meta: string = ''`<br>`[(open)]: boolean = false` | `<ruby-morph-dialog src="/cover.jpg" title="Dunes" meta="Pixel study · 2026">…body…</ruby-morph-dialog>` |
| Dock | `ruby-dock` | `items: readonly RubyDockItem[] = required`<br>`(activate): RubyDockItem` | `<ruby-dock [items]="apps" aria-label="Apps" (activate)="open($event)" />` |

## Page blocks

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Block frame | `ruby-block` | `options: RubyBlockOptions = –`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'` | `<ruby-block eyebrow="Features" heading="Small parts" layout="aside">` |
| Hero | `ruby-hero` | `align: 'center' \| 'start' = 'center'` | `<ruby-hero>` |
| Project grid | `ruby-project-grid` | `projects: readonly RubyProject[] = required`<br>`look: 'gallery' \| 'covers' \| 'index' = 'gallery'`<br>`cardWidth: string = –`<br>`filters: boolean = true`<br>`linkLabel: string = 'Open project'`<br>`[(picked)]: string[] = []`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'` | `<ruby-project-grid heading="Selected work" [projects]="work" look="covers" />` |
| Pricing | `ruby-pricing`<br>`ruby-price-tier` | **RubyPricing**<br>`tiers: readonly RubyPriceTier[] = required`<br>`currency: string = 'EUR' (or the app's provideRuby dates.currency)`<br>`yearlyNote: string = ''`<br>`[(period)]: 'month' \| 'year' = 'month'`<br>`(choose): RubyPriceTier`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'`<br>**RubyPriceTierCard**<br>`tier: RubyPriceTier = required`<br>`period: 'month' \| 'year' = 'month'`<br>`currency: string = 'EUR' (or the app's provideRuby dates.currency)`<br>`(choose): void` | `<ruby-pricing heading="Pick a plan" [tiers]="tiers" [(period)]="period" yearlyNote="−20%" (choose)="start($event)" />` |
| Logos and quotes | `ruby-logo-strip`<br>`ruby-quotes` | **RubyLogoStrip**<br>`logos: readonly RubyLogo[] = required`<br>`speed: number = 32`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'`<br>**RubyQuotes**<br>`quotes: readonly RubyQuote[] = required`<br>`equalHeight: boolean = false`<br>`speed: number = 24`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'` | `<ruby-logo-strip eyebrow="Trusted by" [logos]="clients" />` |
| Call to action | `ruby-cta-band` | `look: 'well' \| 'ruby' = 'well'`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'` | `<ruby-cta-band heading="Start building" lede="Free while you try it.">` |
| Footer | `ruby-site-footer` | `columns: readonly RubyFooterColumn[] = []`<br>`note: string = ''`<br>`appearance: boolean = true`<br>`layout: 'stacked' \| 'aside' = 'aside'` | `<ruby-site-footer [columns]="links" note="© 2026 Ruby Labs">` |

## Charts

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Chart frame | `ruby-chart-frame`<br>`ng-template[rubyChartTip]`<br>`ng-template[rubyChartLegend]` | – | – |
| Line chart | `ruby-line-chart` | `aria-label: string \| undefined = undefined`<br>`state: 'ready' \| 'loading' \| 'empty' \| 'error' = 'ready'`<br>`mini: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`legend: 'auto' \| 'none' = 'auto'`<br>`[(active)]: number \| null = null`<br>`labels: readonly RubyChartLabel[] = required`<br>`series: readonly RubyChartSeries[] = required`<br>`tickFormat: (value: number) => string = –`<br>`tipFormat: (value: number) => string = –` | `<ruby-line-chart [labels]="days" [series]="[{ name: 'Requests', values: requests }]" aria-label="Requests per day" />` |
| Area chart | `ruby-area-chart` | `aria-label: string \| undefined = undefined`<br>`state: 'ready' \| 'loading' \| 'empty' \| 'error' = 'ready'`<br>`mini: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`legend: 'auto' \| 'none' = 'auto'`<br>`[(active)]: number \| null = null`<br>`labels: readonly RubyChartLabel[] = required`<br>`series: readonly RubyChartSeries[] = required`<br>`tickFormat: (value: number) => string = –`<br>`tipFormat: (value: number) => string = –` | `<ruby-area-chart [labels]="days" [series]="byModel" aria-label="Tokens by model" />` |
| Bar chart | `ruby-bar-chart` | `aria-label: string \| undefined = undefined`<br>`state: 'ready' \| 'loading' \| 'empty' \| 'error' = 'ready'`<br>`mini: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`legend: 'auto' \| 'none' = 'auto'`<br>`[(active)]: number \| null = null`<br>`labels: readonly RubyChartLabel[] = required`<br>`series: readonly RubyChartSeries[] = required`<br>`tickFormat: (value: number) => string = –`<br>`tipFormat: (value: number) => string = –`<br>`orientation: 'vertical' \| 'horizontal' = 'vertical'`<br>`layout: 'grouped' \| 'stacked' = 'grouped'`<br>`focus: number = –` | `<ruby-bar-chart [labels]="weekdays" [series]="[{ name: 'Sessions', values: sessions }]" aria-label="Sessions per weekday" />` |
| Donut chart | `ruby-donut-chart` | `aria-label: string \| undefined = undefined`<br>`state: 'ready' \| 'loading' \| 'empty' \| 'error' = 'ready'`<br>`mini: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`legend: 'auto' \| 'none' = 'auto'`<br>`[(active)]: number \| null = null`<br>`slices: readonly RubyChartSlice[] = required`<br>`label: string = 'Total'` | `<ruby-donut-chart [slices]="byModel" label="Tokens" aria-label="Tokens by model" />` |

## Import groups

| Group | Includes |
|---|---|
| `RubyAccordionImports` | `RubyAccordion`, `RubyAccordionItem`, `RubyAccordionTitle`, `RubyAccordionBody` |
| `RubyButtonImports` | `RubyButton`, `RubyIconButton` |
| `RubyCalendarImports` | `RubyCalendar`, `RubyRangeCalendar` |
| `RubyCardImports` | `RubyCard`, `RubyCardAction` |
| `RubyCarouselImports` | `RubyCarousel`, `RubySlide` |
| `RubyCollapsibleImports` | `RubyCollapsible`, `RubyCollapsibleTrigger`, `RubyCollapsibleContent`, `RubyCollapsibleLazy` |
| `RubyCommandMenuImports` | `RubyCommandMenu`, `RubyCommandTrigger`, `RubyCommandOption` |
| `RubyCompareImports` | `RubyCompare`, `RubyBefore`, `RubyAfter` |
| `RubyDialogImports` | `RubyDialogTrigger`, `RubyDialog`, `RubyDialogTitle`, `RubyDialogDescription`, `RubyDialogActions`, `RubyDialogClose` |
| `RubyDrawerImports` | `RubyDrawer`, `RubyDialogTrigger`, `RubyDialogTitle`, `RubyDialogDescription`, `RubyDialogActions`, `RubyDialogClose` |
| `RubyFieldImports` | `RubyField`, `RubyInput`, `RubyTextarea`, `RubyNativeSelect` |
| `RubyFileUploadImports` | `RubyDropzone`, `RubyFileList`, `RubyFileItem` |
| `RubyFormFieldImports` | `RubyFormField`, `RubyLabel`, `RubyDescription`, `RubyError` |
| `RubyHotkeyImports` | `RubyHotkey`, `RubyHotkeyScope` |
| `RubyHoverCardImports` | `RubyHoverCard`, `RubyHoverCardTrigger` |
| `RubyInViewImports` | `RubyInView`, `RubyStagger` |
| `RubyLightboxImports` | `RubyLightbox`, `RubyLightboxGroup` |
| `RubyListboxImports` | `RubyListbox`, `RubyOption` |
| `RubyListImports` | `RubyList`, `RubyListItem` |
| `RubyMenuImports` | `RubyMenubar`, `RubyMenuLabel`, `RubyMenuGroup`, `RubyMenuTrigger`, `RubySubmenuTrigger`, `RubyContextMenuTrigger`, `RubyMenu`, `RubyContextMenu`, `RubyMenuItem`, `RubyMenuItemCheckbox`, `RubyMenuItemRadioGroup`, `RubyMenuItemRadio` |
| `RubyMessageImports` | `RubyMessage`, `RubyMessageActions`, `RubyMessageButtons` |
| `RubyNavMenuImports` | `RubyNavMenu`, `RubyNavItem`, `RubyNavContent`, `RubyNavLink`, `RubyNavScope` |
| `RubyOptionListImports` | `RubyOptionList`, `RubyOptionContent`, `RubyOptionEmpty` |
| `RubyPasswordImports` | `RubyPassword`, `RubyField`, `RubyPasswordInput`, `RubyPasswordToggle`, `RubyPasswordStrength` |
| `RubyPopoverImports` | `RubyPopover`, `RubyPopoverTrigger` |
| `RubyPricingImports` | `RubyPricing`, `RubyPriceTierCard` |
| `RubyPromptComposerImports` | `RubyPromptComposer`, `RubyAttachment` |
| `RubyRadioGroupImports` | `RubyRadioGroup`, `RubyRadio` |
| `RubySearchImports` | `RubySearch`, `RubyField`, `RubyInput`, `RubySearchClear` |
| `RubySegmentedImports` | `RubySegmented`, `RubyToggle` |
| `RubySettingsImports` | `RubySettingsSection`, `RubySettingsRow` |
| `RubySidebarImports` | `RubySidebar`, `RubySidebarSection`, `RubySidebarItem`, `RubySidebarItemAction`, `RubySidebarTrigger` |
| `RubySliderImports` | `RubySlider`, `RubyRangeSlider` |
| `RubySortableListImports` | `RubySortableList`, `RubySortableItem` |
| `RubyStackImports` | `RubyStack`, `RubyCluster`, `RubyGrid` |
| `RubyStepperImports` | `RubyStepper`, `RubyStep` |
| `RubySuggestionsImports` | `RubySuggestions`, `RubySuggestion` |
| `RubyTableImports` | `RubyTable`, `RubyCell`, `RubyCellOf`, `RubyHeaderCell` |
| `RubyTabsImports` | `RubyTabs`, `RubyTabList`, `RubyTab`, `RubyTabPanel` |
| `RubyTimelineImports` | `RubyTimeline`, `RubyTimelineItem` |
| `RubyToggleGroupImports` | `RubyToggleGroup`, `RubyToggle` |
| `RubyToolbarImports` | `RubyToolbar`, `RubyToolbarItem`, `RubyToolbarGroup`, `RubyToolbarToggle` |
| `RubyViewTransitionImports` | `RubyRouteTransition`, `RubyTransitionName` |
| `RubyVirtualListImports` | `RubyVirtualList`, `RubyVirtualItem` |

## Services

All are `providedIn: 'root'`; inject them.

| Service | Members | Example |
|---|---|---|
| `RubyMotion` | `speed`: signal index into `RUBY_SPEEDS` (Instant 0, Swift .55, Default .875, Calm 1.35)<br>`factor`, `instant`: computed<br>`spring`, `bouncy`: CSS `linear()` easings<br>`ms(base)`: base ms × speed | `motion.speed.set(0)` |
| `RubyTheme` | `mode`: signal `'light' \| 'dark'`, starts from `provideRuby({ theme: { mode } })` or the device; a pick that differs from the start is stored | `theme.mode.set('dark')` |
| `RubyConfig` | `options`: the config passed to `provideRuby`<br>`style`: signal of the style options in effect<br>`setStyle(patch)`: merges options and rewrites `<style id="ruby-config">`; shapes redraw when outlines change<br>`resetStyle()`: back to the options passed to `provideRuby` | `config.setStyle({ radius: '10px' })` |
| `RubyPalette` | `palette`: signal of the brand and ground colors in effect<br>`set({ accent, ground })`: rewrites `<style id="ruby-palette">`; canvas effects redraw<br>`reset()`: back to the colors passed to `withRubyPalette` | `palette.set({ accent: '#2563eb' })` |
| `RubyToaster` | `show(text \| RubyToastOptions): RubyToastRef` with `dismiss()` and `update()`<br>`promise(task, { loading, success, error }, options?)`<br>Options: `title`, `body`, `status`, `icon`, `action { label, run }`, `placement`, `duration` | `toaster.show({ title: 'Saved', status: 'success' })` |
| `RubyHotkeys` | `bind(shortcut, handler, options?)`: returns an unbind function<br>`enter(scope, { modal? })`: returns a leave function<br>`scope`, `active`: computed<br>`labels(shortcut)`, `text(shortcut)`: key labels for the platform | `hotkeys.bind('mod+k', open)` |
| `RubyAnnouncer` | `polite(msg)`, `assertive(msg)`, `announce(msg, politeness)`, `clear()` | `announcer.polite('Copied')` |
| `RubyBreakpoints` | `isMobile`, `isTablet`, `hover`: signals<br>`pointer`: computed `'fine' \| 'coarse'` | `@if (bp.isMobile()) { … }` |
| `RubyScrollLock` | `lock()`: returns an unlock function, counts nested locks<br>`locked`: computed | `const unlock = scrollLock.lock()` |
| `RubyInstantNav` | `enabled`: signal<br>`prefetch(url, { data? })`: loads the lazy code of the routes `url` lands on, and runs their `rubyPrefetch` hooks with `data: true` | `nav.prefetch('/users/42', { data: true })` |
| `RubyShapeAnimator` | Animates shape paths frame by frame for morphs. Used by `ruby-fuse` and the showpieces. | – |

## Functions, providers and shape kinds

| Export | What it does |
|---|---|
| `provideRuby(config?, ...features)` | The app setup in one call: `theme`, `motion`, `style`, `iconSet`, `labels`, `overlays`, `dates` and `transitions` defaults, plus the features below. See `configuration.md`. |
| `withRubyPalette({ accent, ground })` | Feature: rebuilds the brand scale from `accent` and tints the neutrals and layers toward `ground`, in light and dark. |
| `paletteCss({ accent, ground })` | The stylesheet `withRubyPalette` writes, as a string, for a build script under a CSP without nonces. |
| `withRubyInstantNav(options?)` | Feature: the same as `provideRubyInstantNav(options)`. |
| `withRubyKeepAlive(options?)` | Feature: the same as `provideRubyKeepAlive(options)`. Option `max` (5). |
| `withRubyToaster(options?)` | Feature: the same as `provideRubyToaster(options)`. Options `placement`, `duration`, `maxToasts` (3), `gap` (12), `offset` (24). |
| `withRubyPanelScrolling()` | Feature: the same as `provideRubyPanelScrolling()`. |
| `provideShapeKinds({ name: kind })` | Registers shape kinds by name for `[rubyShape]="'name'"`. |
| `rectShape`, `notchShape`, `tabsShape`, `badgeNotchShape` | The built-in single-outline kinds. |
| `groupShape`, `bridgeShape`, `edgeNotchShape` | Joins: one outline around several elements, a concave bridge between two, a notch at an edge. Pass the elements with `rubyShapeTargets`. For a run of items that fuse and split as their state changes, use `ruby-fuse` instead. |
| `provideRubyOverlays({ scrollBehavior })` | Sets what open menus, popovers, tooltips and hover cards do when the page scrolls (`'block'`, `'reposition'` or `'close'`) for the part of the app it is provided in. Unset, each float keeps its own default. It wins over `provideRuby({ overlays: { scrollBehavior } })` and keeps the rest of those options. |
| `provideRubyInstantNav(options?)` | Instant navigation: prefetches route code for visible links and code plus data (`data: { rubyPrefetch }`) on hover, focus and press. Options `enabled`, `viewport`, `intent`, `hoverDelay`, `concurrency`, `cacheMaxAge` (how long `RubyNavCache` keeps an entry, 30 s); per link `data-ruby-prefetch="intent" \| "off"`. See `components/instant-nav.md`. |
| `withRubyViewTransitions(options?)` | Router feature for `provideRouter`: Angular's view transitions with the library's motion. Options `enabled`, `defaultAxis` and `shift` win over `provideRuby({ transitions })`. Pairs with `rubyRouteTransition` and `rubyTransitionName`. See `components/view-transitions.md`. |
| `skeletonSamples(count, sample)` | Placeholder items so a list or table can lay out rows under `[rubySkeleton]` before data arrives. |
| `motionBlur(el, duration, amount, axis?)` | The directional blur for travelling elements (motion rule 3). |
| `motionBlurFilter(doc, duration, amount, axis, done?)` | The filter behind `motionBlur`, as a CSS `url(#…)`, for places that can't set `style.filter`, such as view transition pseudo-elements. |
| `originFrom(trigger, popup)` | Points a popup's `transform-origin` at its trigger (motion rule 1). |
| `relativeTime(value, now?, style?, locale?)` | The string behind the `rubyRelativeTime` pipe. |
| `injectMorph(bounce?, base?)` | The FLIP helper behind the morphing popover and dialog. |
| `chartColor(slot)` | `var(--chart-N)` for series slot 1–8, wrapping after 8; the colour the charts use. |

The calendars and date pickers start the week on Monday. To change it app-wide, set
`provideRuby({ dates: { firstDayOfWeek } })`, or provide ng-primitives'
`provideDatePickerConfig({ firstDayOfWeek })`, which wins; the pickers pass it on.

Icons are documented in `icons.md`.
