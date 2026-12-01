# API reference

Every public component, directive and pipe in `@reazndev/ruby-ui`, grouped like `components-v1.md`.
Generated from the `input()`, `model()` and `output()` declarations in `projects/ui/src/lib` on
2026-11-20, after the picks were applied. Import everything from `@reazndev/ruby-ui`.

```ts
import { RuButton, RuIcon, ruCheck } from '@reazndev/ruby-ui';
```

## How to read the tables

| Mark | Meaning |
| --- | --- |
| `name: type = default` | An input. `required` means `input.required()`. A union of quoted values lists every value the input takes. |
| `[(name)]` | A model: bind it two-way, or listen to `(nameChange)`. |
| `(name): T` | An output and its payload. |
| from primitive | Inputs and outputs forwarded from an ng-primitives or CDK host directive, under the name shown. |

Inputs named `look` choose between the named options a component kept after the picks (for
example `ru-accordion look="tray"`); the default is the picked default. Button `variant` sets the
kind of button: `secondary` is the quiet everyday button, `primary` and `danger` are the call to
action, `raised` is the control cap used by triggers and toolbars, `ghost` has no fill.

Inputs with a `ru` alias are directive inputs: `[ruTooltip]="'Save'"` sets the tooltip's label.
Components that can load take `loading` and forward it to the auto skeleton (`[ruSkeleton]`), so
`ruSkeletonDelay` and `ruSkeletonMinDuration` appear under "from primitive".

## Foundations

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Shape | `[ruShape]` as ruShape | `ruShape: ShapeKind \| string \| null \| undefined = ''`<br>`ruShapeTarget: ElementInput = null`<br>`ruShapeTargets: readonly ElementInput[] = []` | `<div ruShape ruLayer="1">…</div>` |
| Layer | `[ruLayer]` | `ruLayer: -2 \| -1 \| 0 \| 1 \| 2 = required`<br>`ruPaint: 'surface' \| 'control' \| 'primary' = 'surface'` | `<div ruShape ruLayer="1">card</div>` |
| Interactive | `[ruInteractive]` | `ruInteractiveDisabled: boolean = false` | `<div ruInteractive ruLayer="1">…</div>` |
| Hover zone | `[ruHoverZone]` as ruHoverZone | `ruHoverZone: string = required`<br>`(ruHoverZoneChange): HTMLElement \| null` | `<div ruHoverZone="button" (ruHoverZoneChange)="tip($event)">…</div>` |
| Sliding indicator | `[ruIndicator]` as ruIndicator | `ruIndicator: HTMLElement \| ElementRef<HTMLElement> \| null \| undefined = null` | `<span class="thumb" [ruIndicator]="active()" ruShape ruLayer="1"></span>` |
| Icon | `ru-icon` | `icon: RuIconData = required`<br>`morph: 'ease' \| 'spring' \| 'stagger' = 'ease'`<br>`badge: boolean = false`<br>`set: 'lucide' \| 'hugeicons' = –` | `<ru-icon [icon]="ruCheck" />` |
| Icon state | `ru-icon-state` | `icon: RuIconData = required`<br>`state: 'idle' \| 'busy' \| 'done' \| 'error' = 'idle'`<br>`morph: 'ease' \| 'spring' \| 'stagger' = 'stagger'`<br>`reaction: 'spin' \| 'ring' \| 'pop' \| 'fly' \| 'shake' = –` | `<ru-icon-state [icon]="ruCopy" [state]="copied() ? 'done' : 'idle'" />` |
| Kbd | `ru-kbd` | `keys: string = required`<br>`platform: 'auto' \| 'apple' \| 'other' = 'auto'` | `<ru-kbd keys="mod+k" />` |
| Hotkey | `[ruHotkey]` as ruHotkey<br>`[ruHotkeyScope]` | **RuHotkey**<br>`ruHotkey: string = required`<br>`ruHotkeyIn: string = RU_GLOBAL_SCOPE`<br>**RuHotkeyScope**<br>`ruHotkeyScope: string = required`<br>`ruHotkeyScopeModal: boolean = true` | `<button ruButton ruHotkey="mod+enter">Send</button>` |
| Fuse | `ru-fuse` | `items: readonly ElementInput[] \| string = []`<br>`on: readonly boolean[] \| string \| null = null`<br>`paint: 'surface' \| 'control' \| 'primary' \| 'tint' \| 'none' = 'control'`<br>`orientation: 'auto' \| 'horizontal' \| 'vertical' = 'auto'`<br>`maxGap: number = Infinity`<br>`seam: boolean = false`<br>`duration: number = RU_DURATION.move` | `<ru-fuse [items]="items()" [on]="picked()" />` |

## Actions

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Button | `button[ruButton], a[ruButton]` as ruButton | `variant: 'primary' \| 'secondary' \| 'raised' \| 'ghost' \| 'danger' = 'secondary'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`type: 'button' \| 'submit' \| 'reset' = 'button'`<br>`icon: RuIconData \| null = null`<br>`iconEnd: RuIconData \| null = null`<br>from primitive: disabled, loading | `<button ruButton variant="primary" [loading]="saving()">Save</button>` |
| Icon button | `button[ruIconButton], a[ruIconButton]` as ruIconButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`type: 'button' \| 'submit' \| 'reset' = 'button'`<br>`variant: 'primary' \| 'secondary' \| 'raised' \| 'ghost' \| 'danger' = 'ghost'`<br>`icon: RuIconData = required`<br>`aria-label: string = required`<br>`round: boolean = false`<br>from primitive: disabled, loading | `<button ruIconButton [icon]="ruCopy" aria-label="Copy link"></button>` |
| Split button | `ru-split-button` | `variant: 'primary' \| 'secondary' \| 'raised' = 'primary'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`disabled: boolean = false`<br>`menu: NgpOverlayContent<unknown> = required`<br>`menuLabel: string = 'More options'`<br>`(action): void` | `<ru-split-button variant="primary" [menu]="more" (action)="deploy()">Deploy</ru-split-button>` |
| Button group | `ru-button-group` | `variant: 'primary' \| 'secondary' \| 'raised' = 'raised'` | `<ru-button-group aria-label="Alignment">` |
| Toggle button | `button[ruToggleButton]` as ruToggleButton | `icon: RuIconData \| null = null`<br>`iconOn: RuIconData \| null = null`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`iconOnly: boolean = false`<br>from primitive: selected, disabled<br>outputs from primitive: (selectedChange) | `<button ruToggleButton [(selected)]="bold" [icon]="ruBold" aria-label="Bold"></button>` |
| Copy button | `button[ruCopyButton]` as ruCopyButton | `value: string = required`<br>`variant: 'ghost' \| 'secondary' \| 'raised' \| null = null`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`announce: string = 'Copied'`<br>`copiedLabel: string = 'Copied'`<br>`(copiedChange): boolean`<br>from primitive: disabled | `<button ruCopyButton [value]="url" aria-label="Copy link"></button>` |
| Action bar | `ru-action-bar` | – | `<ru-action-bar aria-label="Message">` |
| Toolbar | `ru-toolbar`<br>`[ruToolbarItem]`<br>`ru-toolbar-separator` | **RuToolbar**<br>`surface: 'well' \| 'none' = 'well'`<br>from primitive: orientation<br>**RuToolbarItem**<br>from primitive: ruToolbarItemDisabled | `<ru-toolbar aria-label="Format">` |
| Link | `a[ruLink]` | `external: boolean = false` | `<a ruLink href="/changelog">Changelog</a>` |
| Hold-to-confirm button | `button[ruHoldButton]` as ruHoldButton | `duration: number = 1200`<br>`icon: RuIconData \| null = null`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`confirmLabel: string = 'Confirm'`<br>`(confirm): void`<br>from primitive: disabled | `<button ruHoldButton [icon]="ruTrash2" (confirm)="delete()">Delete</button>` |
| Floating action button | `button[ruFab]` | `icon: RuIconData = required`<br>`scrollTarget: HTMLElement \| null = null`<br>`[(tucked)]: boolean = false`<br>from primitive: disabled | `<button ruFab [icon]="ruPencil" [scrollTarget]="feed">Compose</button>` |

## Form controls

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Form field | `ru-form-field`<br>`[ruLabel]`<br>`[ruDescription]`<br>`[ruError]` | **RuLabel**<br>from primitive: id<br>**RuDescription**<br>from primitive: id<br>**RuError**<br>from primitive: id, ruError | `<ru-form-field><label ruLabel>Name</label><ru-field><input ruInput /></ru-field><p ruError="required">Required</p></ru-form-field>` |
| Field (text input, textarea) | `ru-field`<br>`input[ruInput]`<br>`textarea[ruTextarea]` | **RuField**<br>`variant: 'well' \| 'floating' = 'well'`<br>**RuInput**<br>from primitive: id, disabled<br>**RuTextarea**<br>from primitive: id, disabled | `<ru-field variant="floating"><input ruInput placeholder="Email" /></ru-field>` |
| Search field | `ru-field[ruSearch]`<br>`button[ruSearchClear]` | **RuSearch**<br>`ruSearch: string = ''`<br>**RuSearchClear**<br>`aria-label: string = 'Clear search'` | `<ru-field ruSearch="mod+k"><input ruInput type="search" /><button ruSearchClear></button></ru-field>` |
| Password field | `ru-field[ruPassword]`<br>`input[ruPasswordInput]`<br>`button[ruPasswordToggle]`<br>`ru-password-strength` | **RuPassword**<br>from primitive: visible, defaultVisible<br>outputs from primitive: (visibleChange)<br>**RuPasswordInput**<br>from primitive: id, disabled<br>**RuPasswordStrength**<br>`value: string \| null \| undefined = ''` | `<ru-field ruPassword><input ruPasswordInput /><button ruPasswordToggle></button></ru-field>` |
| Number field | `ru-number-field` | `[(value)]: number \| null = null`<br>`min: number = -Infinity`<br>`max: number = Infinity`<br>`step: number = 1`<br>`largeStep: number = 10`<br>`disabled: boolean = false`<br>`readonly: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`buttons: 'split' \| 'start' \| 'end' = 'split'`<br>`placeholder: string = ''`<br>`aria-label: string \| null = null`<br>`decreaseLabel: string = 'Decrease'`<br>`increaseLabel: string = 'Increase'` | `<ru-number-field [(value)]="seats" [min]="1" [max]="50" aria-label="Seats" />` |
| OTP input | `ru-otp` | `[(value)]: string = ''`<br>`length: number = 6`<br>`group: number = 3`<br>`pattern: string = '[0-9]'`<br>`placeholder: string = ''`<br>`disabled: boolean = false`<br>`invalid: boolean = false`<br>`aria-label: string = 'One-time code'`<br>`(complete): string` | `<ru-otp [(value)]="code" (complete)="verify($event)" aria-label="Verification code" />` |
| Checkbox | `ru-checkbox` | `disabled: boolean = false`<br>`[(checked)]: boolean = false`<br>`[(indeterminate)]: boolean = false`<br>`required: boolean = false` | `<ru-checkbox [(checked)]="terms">Accept terms</ru-checkbox>` |
| Radio group | `ru-radio-group`<br>`ru-radio` | **RuRadioGroup**<br>`disabled: boolean = false`<br>`[(value)]: T \| null = null`<br>`orientation: NgpOrientation = 'vertical'`<br>**RuRadio**<br>from primitive: value, disabled | `<ru-radio-group [(value)]="plan" aria-label="Plan">` |
| Switch | `ru-switch` | `disabled: boolean = false`<br>`[(checked)]: boolean = false`<br>`required: boolean = false` | `<ru-switch [(checked)]="autoDeploy">Auto-deploy</ru-switch>` |
| Segmented control | `ru-segmented` | `disabled: boolean = false`<br>`[(value)]: T \| null = null` | `<ru-segmented [(value)]="range" aria-label="Range">` |
| Toggle group | `ru-toggle-group`<br>`[ruToggle]` as ruToggle | **RuToggleGroup**<br>`disabled: boolean = false`<br>`[(value)]: T[] = []`<br>**RuToggle**<br>from primitive: ruToggle, disabled | `<ru-toggle-group [(value)]="marks" aria-label="Format">` |
| Slider | `ru-slider`<br>`ru-range-slider` | **RuSlider**<br>`min: number = 0`<br>`max: number = 100`<br>`step: number = 1`<br>`label: string = –`<br>`valueText: (value: number) => string = –`<br>`[(value)]: number = 0`<br>**RuRangeSlider**<br>`min: number = 0`<br>`max: number = 100`<br>`step: number = 1`<br>`label: string = –`<br>`valueText: (value: number) => string = –`<br>`[(value)]: [number, number] = [0, 100]` | `<ru-slider [(value)]="volume" label="Volume" />` |
| Rating | `ru-rating` | `disabled: boolean = false`<br>`[(value)]: number = 0`<br>`count: number = 5`<br>`readonly: boolean = false` | `<ru-rating [(value)]="score" aria-label="Rating" />` |
| File upload | `ru-dropzone`<br>`ru-file-list`<br>`ru-file-item` | **RuDropzone**<br>`accept: string[] \| undefined = undefined`<br>`multiple: boolean = false`<br>`maxFileSize: number \| undefined = undefined`<br>`disabled: boolean = false`<br>`variant: 'well' \| 'row' = 'well'`<br>`label: string = 'Drop files or browse'`<br>`(selected): FileList \| null`<br>`(rejected): NgpFileRejection[]`<br>**RuFileItem**<br>`name: string = required`<br>`size: number = –`<br>`progress: number \| null = null`<br>`error: string \| null = null`<br>`(remove): void` | `<ru-dropzone multiple accept="image/*" (selected)="add($event)" />` |
| Fieldset | `ru-fieldset` | `legend: string = required`<br>`hint: string = –`<br>`disabled: boolean = false` | `<ru-fieldset legend="Profile" hint="Shown on your public page.">` |
| Tag input | `ru-tag-input` | `[(value)]: string[] = []`<br>`suggestions: readonly string[] = []`<br>`placeholder: string = 'Add tag'`<br>`aria-label: string \| undefined = undefined`<br>`disabled: boolean = false` | `<ru-tag-input [(value)]="tags" [suggestions]="known" placeholder="Add tag" aria-label="Tags" />` |
| Smooth caret | `input[ruSmoothCaret]` | – | `<label class="field"><input ruSmoothCaret /></label>` |
| Amount field | `ru-amount-field`<br>`[ruAutoFit]` | **RuAmountField**<br>`[(pair)]: readonly [RuAmountCurrency, RuAmountCurrency] = required`<br>`[(amount)]: number \| null = null`<br>`variant: 'well' \| 'cards' = 'well'`<br>`decimals: number = 2`<br>`locale: string = inject(LOCALE_ID)`<br>**RuAutoFit**<br>`ruAutoFit: string = required`<br>`ruAutoFitMax: number = 44`<br>`ruAutoFitMin: number = 18` | `<ru-amount-field [(pair)]="pair" [(amount)]="amount" />` |

## Pickers

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Listbox | `ru-listbox` | `options: readonly RuPickOption<T>[] = required`<br>`look: 'raised' \| 'pill' = 'raised'`<br>`bare: boolean = false`<br>from primitive: id, value, mode, disabled, compareWith<br>outputs from primitive: (valueChange) | `<ru-listbox [options]="people" [(value)]="picked" aria-label="Assignee" />` |
| Select | `ru-select` | `options: readonly RuPickOption<T>[] = required`<br>`look: 'raised' \| 'quiet' = 'raised'`<br>`placeholder: string = 'Select'`<br>`search: boolean = false`<br>`searchPlaceholder: string = 'Search'`<br>`loading: boolean = false`<br>from primitive: value, disabled, compareWith, placement<br>outputs from primitive: (valueChange), (openChange) | `<ru-select [options]="statuses" [(value)]="status" placeholder="Status" aria-label="Status" />` |
| Combobox | `ru-combobox` | `options: readonly RuPickOption<T>[] = required`<br>`[(value)]: T \| undefined = undefined`<br>`placeholder: string = 'Search'`<br>`aria-label: string \| undefined = undefined`<br>`disabled: boolean = false`<br>`loading: boolean = false` | `<ru-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />` |
| Autocomplete | `ru-autocomplete` | `suggestions: readonly RuAutocompleteSuggestion[] = required`<br>`[(value)]: string = ''`<br>`placeholder: string = ''`<br>`aria-label: string \| undefined = undefined`<br>`icon: RuIconData \| null = ruSearch`<br>`disabled: boolean = false`<br>`loading: boolean = false`<br>`clearable: boolean = false`<br>`minLength: number = 1`<br>`limit: number = 8`<br>`hideExact: boolean = true`<br>`(selected): string`<br>`(committed): string` | `<ru-autocomplete [suggestions]="cities" [(value)]="city" aria-label="City" />` |
| Multi-select | `ru-multi-select` | `options: readonly RuPickOption<T>[] = required`<br>`[(value)]: T[] = []`<br>`look: 'chips' \| 'count' = 'chips'`<br>`placeholder: string = 'Add'`<br>`aria-label: string \| undefined = undefined`<br>`disabled: boolean = false`<br>`loading: boolean = false` | `<ru-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />` |
| Calendar | `ru-calendar`<br>`ru-range-calendar` | **RuCalendar**<br>`view: 'month' \| 'week' = 'month'`<br>`bare: boolean = false`<br>`autofocus: boolean = false`<br>from primitive: date, min, max, disabled, dateDisabled, focusedDate, firstDayOfWeek<br>**RuRangeCalendar**<br>`bare: boolean = false`<br>`autofocus: boolean = false` | `<ru-calendar [(date)]="due" />` |
| Date picker | `ru-date-picker` | `disabled: boolean = false`<br>`[(date)]: Date \| undefined = undefined`<br>`look: 'presets' \| 'field' \| 'segments' = 'presets'`<br>`placeholder: string = 'Pick a date'`<br>`aria-label: string \| undefined = undefined`<br>`firstDayOfWeek: number (1 Monday … 7 Sunday) = 1 (Monday, or the app's provideDatePickerConfig)` | `<ru-date-picker [(date)]="due" aria-label="Due date" />` |
| Date range picker | `ru-date-range-picker` | `[(start)]: Date \| undefined = undefined`<br>`[(end)]: Date \| undefined = undefined`<br>`look: 'presets' \| 'field' = 'presets'`<br>`placeholder: string = 'Pick dates'`<br>`aria-label: string \| undefined = undefined`<br>`firstDayOfWeek: number (1 Monday … 7 Sunday) = 1 (Monday, or the app's provideDatePickerConfig)` | `<ru-date-range-picker [(start)]="from" [(end)]="to" aria-label="Dates" />` |
| Time field | `ru-time-field` | `disabled: boolean = false`<br>`[(value)]: string \| null = null`<br>`hour12: boolean = false` | `<ru-time-field [(value)]="start" aria-label="Start time" />` |
| Color picker | `ru-color-picker` | `[(value)]: string = '#a50f18'`<br>`look: 'popover' \| 'inline' \| 'swatches' = 'popover'`<br>`swatches: readonly string[] = SWATCHES` | `<ru-color-picker [(value)]="tint" />` |
| Option list (internal parts) | `ru-option-list`<br>`ru-option-content`<br>`ru-option-empty`<br>`ru-segments`<br>`ru-range-band`<br>`[ruPickFloat]`<br>`ru-calendar-month`<br>`[ruCalendarRow]` | **RuOptionList**<br>`active: string \| null \| undefined = null`<br>`look: 'pill' \| 'raised' \| 'tint' = 'pill'`<br>`quiet: boolean = false`<br>`rest: string \| null = null`<br>`(activate): string`<br>**RuOptionContent**<br>`option: RuPickOption<unknown> = required`<br>`selected: boolean = false`<br>`mark: 'check' \| 'box' \| 'none' = 'check'`<br>`query: string = ''`<br>**RuSegments**<br>`specs: readonly RuSegmentSpec[] = required`<br>`[(values)]: (number \| null)[] = required`<br>`look: 'tint' \| 'thumb' = 'tint'`<br>`disabled: boolean = false`<br>**RuPickFloat**<br>`ruPickFloat: HTMLElement \| null \| undefined = null`<br>**RuCalendarMonth**<br>`view: 'month' \| 'week' = 'month'`<br>`autofocus: boolean = false` | `<ru-option-list [active]="activeId()" (activate)="activateById($event)">` |

## Overlays

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Popover | `[ruPopoverTrigger]` as ruPopoverTrigger<br>`ru-popover` | – | `<button [ruPopoverTrigger]="panel" ruPopoverTriggerPlacement="bottom">Share</button>` |
| Tooltip | `[ruTooltip]` | `ruTooltip: string = required`<br>`ruTooltipKbd: string = ''`<br>`ruTooltipDescription: string = ''`<br>from primitive: ruTooltipPlacement, ruTooltipDisabled, ruTooltipShowDelay | `<button ruButton [ruTooltip]="'Save'" ruTooltipKbd="mod+s">Save</button>` |
| Menu | `[ruMenuTrigger]` as ruMenuTrigger<br>`[ruSubmenuTrigger]`<br>`ru-menu`<br>`[ruMenuItem]`<br>`[ruMenuItemCheckbox]`<br>`[ruMenuItemRadioGroup]`<br>`[ruMenuItemRadio]` | **RuMenuTrigger**<br>from primitive: ruMenuTrigger, ruMenuTriggerPlacement, ruMenuTriggerOffset, ruMenuTriggerDisabled, ruMenuTriggerContext<br>**RuSubmenuTrigger**<br>`ruSubmenuTriggerPlacement: NgpPlacement = 'right-start'`<br>from primitive: ruSubmenuTrigger<br>**RuMenuItem**<br>from primitive: disabled, closeOnSelect<br>**RuMenuItemCheckbox**<br>from primitive: checked, disabled<br>outputs from primitive: (checkedChange)<br>**RuMenuItemRadioGroup**<br>from primitive: value<br>outputs from primitive: (valueChange)<br>**RuMenuItemRadio**<br>from primitive: value, disabled | `<button [ruMenuTrigger]="menu">Options</button>` |
| Context menu | `[ruContextMenuTrigger]`<br>`ru-context-menu` | **RuContextMenuTrigger**<br>from primitive: ruContextMenuTrigger, ruContextMenuTriggerDisabled, ruContextMenuTriggerContext | `<div [ruContextMenuTrigger]="menu">…</div>` |
| Dialog and alert dialog | `[ruDialogTrigger]` as ruDialogTrigger<br>`ru-dialog`<br>`[ruDialogTitle]`<br>`[ruDialogDescription]`<br>`[ruDialogActions]`<br>`[ruDialogClose]` | **RuDialogTrigger**<br>`ruDialogTrigger: TemplateRef<NgpDialogContext> = required`<br>`ruDialogTriggerCloseOnOutsideClick: boolean = true`<br>`(ruDialogTriggerClosed): R \| undefined`<br>**RuDialog**<br>`tone: 'neutral' \| 'danger' = 'neutral'`<br>from primitive: role<br>**RuDialogClose**<br>`ruDialogClose: unknown = undefined` | `<button [ruDialogTrigger]="confirm">Delete</button>` |
| Drawer | `ru-drawer` | `side: 'bottom' \| 'right' = 'bottom'`<br>`snapPoints: readonly number[] = [1]`<br>`label: string = –` | `<ng-template #sheet><ru-drawer [snapPoints]="[0.5, 1]">…</ru-drawer></ng-template>` |
| Hover card | `[ruHoverCardTrigger]`<br>`ru-hover-card` | **RuHoverCardTrigger**<br>from primitive: ruHoverCardTrigger, ruHoverCardTriggerPlacement<br>**RuHoverCard**<br>`arrow: boolean = true` | `<a href="…" [ruHoverCardTrigger]="card">@reazn</a>` |
| Menubar | `ru-menubar`<br>`[ruMenubarItem]` | **RuMenubar**<br>`surface: 'well' \| 'none' = 'well'`<br>**RuMenubarItem**<br>from primitive: ruMenubarItem, disabled | `<ru-menubar aria-label="Editor">` |
| Tour | `ru-tour` | `steps: readonly RuTourStep[] = required`<br>`[(open)]: boolean = false`<br>`[(step)]: number = 0`<br>`blockTarget: boolean = false`<br>`dismissible: boolean = false`<br>`nextLabel: string = 'Next'`<br>`backLabel: string = 'Back'`<br>`doneLabel: string = 'Done'`<br>`skipLabel: string = 'Skip'`<br>`offset: number = 14`<br>`(finished): void`<br>`(skipped): number` | `<ru-tour [steps]="steps" [(open)]="touring" />` |
| Toast card | `ru-toast-card`<br>`ru-toast` | **RuToastCard**<br>`status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' \| 'loading' = 'neutral'`<br>`heading: string = required`<br>`body: string = –`<br>`icon: RuIconData = –`<br>`badge: 'notch' \| 'inline' = 'notch'`<br>`actionLabel: string = –`<br>`closable: boolean = false`<br>`(action): void`<br>`(dismiss): void` | `<ru-toast-card status="success" heading="Deployed" body="main is live" />` |

## Navigation

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Tabs (joined, pill) | `ru-tabs`<br>`ru-tab-list`<br>`[ruTab]`<br>`[ruTabPanel]` | **RuTabs**<br>`variant: 'raised' \| 'well' \| 'pill' \| 'ghost' = 'raised'`<br>`fill: boolean = false`<br>from primitive: value, activateOnFocus<br>outputs from primitive: (valueChange)<br>**RuTab**<br>from primitive: value, disabled<br>**RuTabPanel**<br>from primitive: value | `<ru-tabs [(value)]="tab">` |
| Navigation menu | `ru-nav-menu`<br>`ru-nav-item`<br>`ng-template[ruNavContent]`<br>`[ruNavLink]`<br>`[ruNavScope]` as ruNavScope | **RuNavMenu**<br>`variant: 'slide' \| 'morph' = 'slide'`<br>from primitive: value<br>outputs from primitive: (valueChange)<br>**RuNavItem**<br>`label: string = required`<br>`value: string = –`<br>`href: string = –`<br>`current: boolean = false`<br>`disabled: boolean = false`<br>**RuNavLink**<br>from primitive: current<br>**RuNavScope**<br>`ruNavScope: RuNavItem \| null = required` | `<ru-nav-menu aria-label="Main">` |
| Sidebar | `ru-sidebar`<br>`ru-sidebar-section`<br>`a[ruSidebarItem], button[ruSidebarItem]`<br>`[ruSidebarTrigger]` | **RuSidebar**<br>`[(collapsed)]: boolean = false`<br>`label: string = 'Sidebar'`<br>`mobile: 'drawer' \| 'rail' = 'drawer'`<br>`[(open)]: boolean = false`<br>**RuSidebarSection**<br>`label: string = –`<br>`[(open)]: boolean = true`<br>**RuSidebarItem**<br>`label: string = required`<br>`icon: RuIconData = –`<br>`badge: string \| number = –`<br>`active: boolean = false` | `<ru-sidebar [(collapsed)]="collapsed">` |
| Top bar | `ru-top-bar` | `scrollTarget: HTMLElement \| null = null`<br>`hideOnScroll: boolean = true` | `<ru-top-bar [scrollTarget]="scroller">` |
| Breadcrumbs | `ru-breadcrumbs` | `items: readonly RuCrumb[] = required`<br>`max: number = 4`<br>`label: string = 'Breadcrumb'`<br>`(navigate): RuCrumb` | `<ru-breadcrumbs [items]="[{ label: 'Home', href: '/' }, { label: 'Projects', href: '/p' }, { label: 'Ruby' }]" />` |
| Pagination | `ru-pagination` | `size: number = 7`<br>`label: string = 'Pagination'`<br>from primitive: page, pageCount, disabled<br>outputs from primitive: (pageChange) | `<ru-pagination [(page)]="page" [pageCount]="12" />` |
| Stepper | `ru-stepper`<br>`ru-step` | **RuStepper**<br>`label: string = 'Steps'`<br>`controls: boolean = true`<br>`backLabel: string = 'Back'`<br>`nextLabel: string = 'Continue'`<br>`finishLabel: string = 'Finish'`<br>`(finish): void` | `<ru-stepper (finish)="save()">` |
| Step track | `ru-step-track` | `steps: readonly RuStepTrackStep[] = required` | `<ru-step-track [steps]="[{ state: 'done' }, { state: 'current' }, { state: 'next' }]" />` |
| Table of contents | `ru-toc` | `items: readonly RuTocItem[] = required`<br>`scrollRoot: HTMLElement \| null = null`<br>`label: string = 'On this page'` | `<ru-toc [items]="sections" [scrollRoot]="article" />` |
| Mobile tab bar | `ru-tab-bar` | `items: readonly RuTabBarItem[] = required`<br>`label: string = 'Main'`<br>from primitive: value<br>outputs from primitive: (valueChange) | `<ru-tab-bar [items]="destinations" [(value)]="tab" />` |

## Disclosure and lists

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Collapsible | `[ruCollapsible], ru-collapsible`<br>`[ruCollapsibleTrigger]`<br>`ru-collapsible-content, [ruCollapsibleContent]` | **RuCollapsible**<br>from primitive: open, defaultOpen, disabled<br>outputs from primitive: (openChange) | `<div ruCollapsible [(open)]="open">` |
| Accordion | `ru-accordion`<br>`ru-accordion-item` | **RuAccordion**<br>`look: 'stack' \| 'tray' \| 'compact' = 'stack'`<br>from primitive: type, value, collapsible, disabled<br>outputs from primitive: (valueChange)<br>**RuAccordionItem**<br>`title: string = required`<br>`icon: RuIconData = –`<br>`level: number = 3`<br>from primitive: value, disabled | `<ru-accordion look="stack" [(value)]="open">` |
| List | `ru-list`<br>`[ruListItem], ru-list-item` | **RuList**<br>`look: 'plain' \| 'tray' = 'plain'`<br>**RuListItem**<br>`selected: boolean = false` | `<ru-list look="tray">` |
| Selectable list | `ru-selectable-list`<br>`[ruOption]` | **RuSelectableList**<br>`[(value)]: T[] = []`<br>`multiple: boolean = true`<br>`look: 'check' \| 'raised' = 'check'`<br>**RuOption**<br>`value: T = required`<br>`disabled: boolean = false` | `<ru-selectable-list [(value)]="picked" aria-label="Files">` |
| Tree | `ru-tree` | `nodes: readonly RuTreeNode[] = required`<br>`aria-label: string = ''`<br>`[(selected)]: RuTreeNode \| null = null` | `<ru-tree [nodes]="files" [(selected)]="file" aria-label="Files" />` |
| Virtual list | `ru-virtual-list`<br>`ng-template[ruVirtualItem]` | **RuVirtualList**<br>`items: readonly T[] = required`<br>`itemSize: number = 36`<br>`look: 'well' \| 'lines' = 'well'`<br>`trackBy: (index: number, item: T) => unknown = (i) => i`<br>from primitive: loading, ruSkeletonDelay, ruSkeletonMinDuration | `<ru-virtual-list [items]="logs" [itemSize]="36">` |
| Sortable list | `ru-sortable-list`<br>`ng-template[ruSortableItem]` | **RuSortableList**<br>`[(items)]: T[] = required`<br>`look: 'cards' \| 'rows' = 'cards'`<br>`label: (item: T) => string = (item) => String(item)` | `<ru-sortable-list [(items)]="tasks" [label]="taskLabel">` |
| Description list | `ru-description-list` | `layout: 'rows' \| 'tiles' = 'rows'`<br>`surface: 'well' \| 'none' = 'well'` | `<ru-description-list>` |

## Data display

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Table | `ru-table`<br>`ng-template[ruCell]`<br>`ng-template[ruRowDetail]`<br>`[ruTableToolbar]` | **RuTable**<br>`data: readonly T[] = required`<br>`columns: readonly RuColumn<T>[] = required`<br>`look: 'lines' \| 'panel' \| 'pills' = 'lines'`<br>`density: 'regular' \| 'compact' = 'regular'`<br>`narrow: 'scroll' \| 'stack' = 'scroll'`<br>`selectable: boolean = false`<br>`trackBy: (index: number, row: T) => unknown = (_, row) => row`<br>`[(selection)]: readonly T[] = []`<br>`[(sort)]: RuSort \| null = null`<br>`[(hiddenColumns)]: readonly string[] = []`<br>`columnMenu: boolean = false`<br>`filterable: boolean = false`<br>`filterPlaceholder: string = 'Filter'`<br>`[(filter)]: string = ''`<br>`resizable: boolean = false`<br>`[(widths)]: Readonly<Record<string, number>> = –`<br>`[(expanded)]: readonly T[] = []`<br>from primitive: loading, ruSkeletonDelay, ruSkeletonMinDuration<br>**RuCell**<br>`ruCell: string = required` | `<ru-table [data]="rows" [columns]="cols" selectable [(selection)]="picked" [(sort)]="sort">` |
| Indicator | `ru-indicator` | `count: number \| undefined = undefined`<br>`max: number = 99`<br>`text: string = –`<br>`showZero: boolean = false`<br>`disabled: boolean = false`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'accent'`<br>`position: 'top-end' \| 'top-start' \| 'bottom-end' \| 'bottom-start' = 'top-end'`<br>`overlap: 'rect' \| 'circle' = 'rect'`<br>`size: 'sm' \| 'md' = 'md'`<br>`processing: boolean = false`<br>`label: string = –` | `<ru-indicator [count]="3"><ru-avatar name="Ada" /></ru-indicator>` |
| Tag group | `ru-tag-group` | `[(tags)]: readonly (T \| RuTag<T>)[] = []`<br>`selection: 'none' \| 'single' \| 'multiple' = 'none'`<br>`[(selected)]: readonly T[] = []`<br>`removable: boolean = false`<br>`disabled: boolean = false`<br>`removeLabel: string = 'Remove'`<br>`(removed): T` | `<ru-tag-group [(tags)]="labels" removable aria-label="Labels" />` |
| Countdown | `ru-countdown` | `to: Date \| number \| string \| null = null`<br>`duration: number \| null = null`<br>`paused: boolean = false`<br>`format: 'auto' \| 'dhms' \| 'hms' \| 'ms' = 'auto'`<br>`look: 'inline' \| 'tiles' = 'inline'`<br>`unitLabels: Partial<Record<RuCountdownUnit, string>> = –`<br>`endedText: string = 'Time is up'`<br>`(ended): void` | `<ru-countdown [to]="launch" />` |
| Typography | `ru-prose, [ruProse]`<br>`ru-blockquote`<br>`mark[ruMark]` | **RuProse**<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>**RuBlockquote**<br>`cite: string = –`<br>`source: string = –`<br>`href: string = –`<br>**RuMark**<br>`tone: 'accent' \| 'warning' \| 'info' \| 'success' = 'accent'`<br>`sweep: boolean = true` | `<article ruProse [innerHTML]="html"></article>` |
| Badge | `ru-badge` | `count: number \| undefined = undefined`<br>`max: number = 99`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'` | `<ru-badge [count]="unread()" tone="accent" />` |
| Chip | `ru-chip` | `variant: 'sunken' \| 'raised' \| 'tint' = 'sunken'`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'`<br>`removable: boolean = false`<br>`removeLabel: string = 'Remove'`<br>`(removed): void` | `<ru-chip variant="tint" tone="info" removable (removed)="drop(tag)">{{ tag }}</ru-chip>` |
| Avatar | `ru-avatar` | `name: string = ''`<br>`src: string = –`<br>`label: string = –`<br>`size: number = 36`<br>`shape: 'circle' \| 'square' = 'circle'`<br>`status: 'online' \| 'away' \| 'busy' \| 'offline' \| null = null` | `<ru-avatar name="Ada Lovelace" src="/ada.jpg" status="online" />` |
| Avatar group | `ru-avatar-group` | `people: readonly RuAvatarPerson[] = []`<br>`total: number = 0`<br>`size: number = 36` | `<ru-avatar-group [people]="team.slice(0, 4)" [total]="team.length" [size]="32" />` |
| Stat | `ru-stat` | `label: string = –`<br>`value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`trend: number = –`<br>`goal: number = –`<br>`goodWhen: 'up' \| 'down' = 'up'`<br>`locale: string = inject(LOCALE_ID)` | `<ru-card><ru-stat label="Revenue" [value]="12480" [format]="eur" [trend]="0.124" /></ru-card>` |
| Progress | `ru-progress` | `value: number \| null = null`<br>`min: number = 0`<br>`max: number = 100`<br>`variant: 'bar' \| 'ring' = 'bar'`<br>`size: number = 48`<br>`showValue: boolean = false` | `<ru-progress [value]="42" aria-label="Upload" />` |
| Meter | `ru-meter` | `value: number = 0`<br>`min: number = 0`<br>`max: number = 100`<br>`warn: number \| undefined = undefined`<br>`danger: number \| undefined = undefined`<br>`variant: 'bar' \| 'gauge' = 'bar'`<br>`showValue: boolean = true` | `<ru-meter [value]="used()" [max]="quota()" [warn]="quota() * 0.75" [danger]="quota() * 0.9" />` |
| Code block | `ru-code-block`<br>`ru-code-frame`<br>`[ruCodeTokens]` | **RuCodeBlock**<br>`code: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'ts'`<br>`filename: string = –`<br>`lineNumbers: boolean = true`<br>`copyable: boolean = true`<br>**RuCodeFrame**<br>`filename: string = –`<br>`copy: string = –`<br>**RuCodeTokens**<br>`ruCodeTokens: readonly RuToken[] = required` | `<ru-code-block lang="ts" filename="clamp.ts" [code]="source" />` |
| Diff view | `ru-diff` | `diff: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'ts'`<br>`filename: string = –`<br>`view: 'unified' \| 'split' = 'unified'` | `<ru-diff lang="ts" filename="clamp.ts" [diff]="patch" view="split" />` |
| Timeline | `ru-timeline`<br>`ru-timeline-item` | **RuTimeline**<br>`look: 'badges' \| 'rail' = 'badges'`<br>from primitive: step, loading, ruSkeletonDelay, ruSkeletonMinDuration<br>**RuTimelineItem**<br>`time: RuTimeInput = required`<br>`icon: RuIconData = –` | `<ru-timeline [loading]="!events()">` |
| Key-value inline | `ru-meta`<br>`[ruMetaItem]` | **RuMetaItem**<br>`icon: RuIconData = –` | `<ru-meta>` |
| Relative time | `ruRelativeTime` | – | `{{ updatedAt \| ruRelativeTime }}` |
| Sparkline | `ru-sparkline` | `values: readonly number[] = required` | `<ru-sparkline [values]="daily" aria-label="Tokens per day, up 12%" />` |
| Hover roster | `ru-roster`<br>`ru-letter-roll` | **RuRoster**<br>`people: readonly RuRosterPerson[] = required`<br>`variant: 'display' \| 'tray' \| 'stack' = 'display'`<br>`label: string = ''`<br>`max: number = Infinity`<br>`(picked): RuRosterPerson`<br>**RuLetterRoll**<br>`text: string = required`<br>`direction: number = 1` | `<ru-roster [people]="team" variant="stack" label="Design" [max]="5" (picked)="open($event)" />` |

## Layout and surfaces

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Surface and well | `[ruSurface]`<br>`[ruWell], ru-well` | **RuSurface**<br>from primitive: ruSurface, paint, shape, shapeTarget<br>**RuWell**<br>from primitive: shape, shapeTarget | `<div ruSurface="1">raised</div>` |
| Card and notch card | `ru-card, [ruCard]`<br>`[ruCardAction]` | **RuCard**<br>`layer: 0 \| 1 = 1`<br>`interactive: boolean = false`<br>`notch: 'top-left' \| 'top-right' \| 'bottom-right' \| 'bottom-left' = 'top-right'`<br>`notchTarget: HTMLElement \| null = null` | `<ru-card>` |
| Stack, cluster, grid | `ru-stack`<br>`ru-cluster`<br>`ru-grid` | **RuStack**<br>`gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 4`<br>`align: 'stretch' \| 'start' \| 'center' \| 'end' = 'stretch'`<br>**RuCluster**<br>`gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 3`<br>`align: 'start' \| 'center' \| 'end' \| 'baseline' = 'center'`<br>`justify: 'start' \| 'center' \| 'end' \| 'space-between' = 'start'`<br>**RuGrid**<br>`gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 4`<br>`min: string = '240px'` | `<ru-stack gap="5">…</ru-stack>` |
| Separator | `ru-separator` | from primitive: orientation | `<ru-separator />` |
| Scroll area | `ru-scroll-area` | `orientation: 'vertical' \| 'horizontal' = 'vertical'`<br>`edge: 'none' \| 'fade' \| 'blur' = 'fade'`<br>`focusable: boolean = true` | `<ru-scroll-area style="height: 240px">…long content…</ru-scroll-area>` |
| Scroll fade | `[ruScrollFade]` as ruScrollFade | `ruScrollFade: 'x' \| 'y' = 'x'`<br>`ruScrollFadeMask: boolean = true` | `<div class="scroller" ruScrollFade="y">…</div>` |
| Bento grid | `ru-bento`<br>`[ruBentoItem]` | **RuBento**<br>`columns: number = 4`<br>`rowHeight: string = '136px'`<br>**RuBentoItem**<br>`cols: number = 1`<br>`rows: number = 1` | `<ru-bento>` |
| Aspect frame | `ru-aspect-frame` | `ratio: string \| number = '7/5'`<br>from primitive: shape, shapeTarget | `<ru-aspect-frame ratio="7/5"><img src="…" alt="…" /></ru-aspect-frame>` |
| Section | `ru-section` | `heading: string = required`<br>`description: string = –`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`size: 'md' \| 'sm' = 'md'` | `<ru-section heading="Billing" description="Plan, seats and invoices.">…</ru-section>` |
| Split pane | `ru-split-pane` | `[(size)]: number = 50`<br>`orientation: 'horizontal' \| 'vertical' = 'horizontal'`<br>`min: number = 120`<br>`snaps: readonly number[] = []`<br>`ticks: 'start' \| 'end' \| 'none' = 'end'`<br>`aria-label: string = 'Resize panes'` | `<ru-split-pane [(size)]="split" [min]="160" [snaps]="[25, 50, 75]">` |
| Shape clip | `[ruShapeClip]` | – | `<figure ruShape ruLayer="1"><img ruShapeClip src="…" alt="…" /></figure>` |

## Feedback and status

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Banner | `ru-banner` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'info'`<br>`icon: RuIconData = –`<br>`dismissible: boolean = false`<br>`[(open)]: boolean = true` | `<ru-banner status="warning" dismissible>` |
| Inline alert | `ru-alert` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'info'`<br>`variant: 'block' \| 'compact' = 'block'`<br>`heading: string = –`<br>`icon: RuIconData = –` | `<ru-alert status="warning" heading="Unsaved changes">Leaving now discards them.</ru-alert>` |
| Spinner | `ru-spinner` | `size: number = 16`<br>`label: string = 'Loading'` | `<ru-spinner />` |
| Skeleton | `ru-skeleton` | `shape: 'text' \| 'pill' \| 'card' \| 'circle' = 'text'` | `<ru-skeleton shape="circle" />` |
| Auto skeleton | `[ruSkeleton]` as ruSkeleton | `ruSkeleton: boolean = false`<br>`ruSkeletonDelay: number = 150`<br>`ruSkeletonMinDuration: number = 400` | `<section [ruSkeleton]="loading()">…</section>` |
| Status dot | `ru-status-dot` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'`<br>`pulse: boolean = false`<br>`label: string = –` | `<ru-status-dot status="success" /> Ready` |
| Empty state block | `ru-empty-state` | `icon: RuIconData = required`<br>`text: string = required`<br>`variant: 'badge' \| 'well' \| 'row' = 'well'` | `<ru-empty-state [icon]="ruInbox" text="No issues yet">` |

## Media

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Image | `ru-image` | `src: string = ''`<br>`alt: string = required`<br>`ratio: string \| number = '7/5'`<br>`lazy: boolean = true` | `<ru-image src="cover.jpg" alt="Dunes" ratio="7/5" />` |
| Video player | `ru-video` | `src: string = required`<br>`poster: string = ''`<br>`label: string = required`<br>`ratio: string \| number = '16/9'`<br>`loop: boolean = true` | `<ru-video src="clip.webm" poster="clip.jpg" label="Product tour" ratio="16/10" />` |
| Carousel | `ru-carousel`<br>`[ruSlide]` | **RuCarousel**<br>`look: 'peek' \| 'deck' = 'peek'`<br>`label: string = required`<br>`[(index)]: number = 0` | `<ru-carousel label="Projects" [(index)]="i">` |
| Lightbox | `[ruLightbox]` as ruLightbox<br>`[ruLightboxGroup]`<br>`ru-lightbox-view` | **RuLightbox**<br>`ruLightbox: string = ''` | `<button ruLightbox="full.jpg" aria-label="Open dunes"><ru-image src="thumb.jpg" alt="Dunes" /></button>` |
| Compare slider | `ru-compare`<br>`[ruBefore]`<br>`[ruAfter]` | **RuCompare**<br>`label: string = 'Compare'`<br>`ratio: string \| number = '3/2'`<br>`[(value)]: number = 50` | `<ru-compare [(value)]="split" label="Colour grade">` |
| Marquee | `ru-marquee` | `look: 'strip' \| 'rail' \| 'tray' = 'strip'`<br>`speed: number = 40`<br>`reverse: boolean = false` | `<ru-marquee speed="40"><span>Linear</span><span>Figma</span>…</ru-marquee>` |
| Showcase frame | `ru-showcase-frame` | `look: 'tabs' \| 'drawer' \| 'split' = 'tabs'`<br>`code: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'html'`<br>`filename: string = –` | `<ru-showcase-frame [code]="source" lang="html"><button ruButton>Save</button></ru-showcase-frame>` |
| Expand gallery | `ru-expand-gallery` | `items: readonly RuGalleryItem[] = required`<br>`orientation: 'auto' \| 'horizontal' \| 'vertical' = 'auto'`<br>`[(active)]: number = 0`<br>`(opened): RuGalleryItem` | `<ru-expand-gallery [items]="covers" (opened)="open($event)" />` |
| Pinch-off player | `ru-pinch-player` | `[(playing)]: boolean = false`<br>`buttonPaint: 'primary' \| 'control' = 'primary'`<br>`progress: number = 0`<br>`time: string = ''` | `<ru-pinch-player [(playing)]="playing" [progress]="0.4" time="1:24" />` |

## AI

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Prompt composer | `ru-prompt-composer` as ruPromptComposer<br>`ru-attachment` | **RuPromptComposer**<br>`look: 'tray' \| 'pill' \| 'auto' = 'auto'`<br>`streaming: boolean = false`<br>`placeholder: string = 'Ask anything'`<br>`label: string = 'Prompt'`<br>`(stop): void`<br>`(attach): File[]`<br>outputs from primitive: (send)<br>**RuAttachment**<br>`name: string = required`<br>`(removed): void` | `<ru-prompt-composer #composer [streaming]="busy()" (send)="ask($event)" (stop)="cancel()" (attach)="add($event)">` |
| Thread | `ru-thread` as ruThread | `newLabel: string = 'new'` | `<ru-thread>` |
| Message | `ru-message`<br>`ru-message-actions`<br>`ru-message-buttons` | **RuMessage**<br>`from: 'user' \| 'assistant' = 'assistant'`<br>`streaming: boolean = false`<br>**RuMessageActions**<br>`look: 'tray' \| 'quiet' = 'tray'`<br>`actions: readonly RuMessageAction[] = ['copy', 'retry', 'rate']`<br>`text: string = ''`<br>`[(rating)]: 'up' \| 'down' \| null = null`<br>`(retry): void`<br>`(edit): void` | `<ru-message from="assistant" [streaming]="busy()">` |
| Streaming text | `ru-streaming-text` | `text: string = required`<br>`streaming: boolean = false` | `<ru-streaming-text [text]="answer()" [streaming]="busy()" />` |
| Reasoning and tool call | `ru-reasoning`<br>`ru-tool-call` | **RuReasoning**<br>`running: boolean = false`<br>`seconds: number = –`<br>`[(open)]: boolean = false`<br>**RuToolCall**<br>`status: 'running' \| 'done' \| 'error' = 'running'` | `<ru-reasoning [running]="thinking()">` |
| Suggestions | `ru-suggestions`<br>`button[ruSuggestion]` | **RuSuggestions**<br>from primitive: step<br>**RuSuggestion**<br>from primitive: ruSuggestion | `<ru-suggestions>` |
| Message scroller | `ru-message-scroller` as ruMessageScroller | `threshold: number = 70`<br>`start: 'start' \| 'end' = 'end'`<br>`role: 'log' \| 'feed' \| 'region' = 'log'`<br>`aria-label: string = ''`<br>`newLabel: string = 'new'`<br>`countSelector: string = ''`<br>`countNew: boolean = true` | `<ru-message-scroller style="height: 320px" aria-label="Build log">` |
| Citation | `ru-citation` | `source: RuCitationSource = required`<br>`index: number = 1`<br>`look: 'number' \| 'chip' = 'number'` | `<ru-citation [index]="1" [source]="source" />` |

## Effects

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Sliding number | `ru-sliding-number` | `value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`locale: string = inject(LOCALE_ID)`<br>`direction: number = –`<br>`max: number = –`<br>`announce: boolean = true` | `<ru-sliding-number [value]="credits()" [format]="{ style: 'currency', currency: 'EUR' }" />` |
| Number flow | `ru-number-flow` | `value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`locale: string = inject(LOCALE_ID)` | `<ru-number-flow [value]="price()" [format]="{ style: 'currency', currency: 'EUR' }" />` |
| Text loop | `ru-text-loop` | `words: readonly string[] = required`<br>`interval: number = 2600` | `<ru-text-loop [words]="words" variant="blur" />` |
| Text shimmer | `[ruTextShimmer]` | – | `<span ruTextShimmer>Thinking</span>` |
| Text reveal | `ru-text-reveal` | `text: string = required`<br>`step: number = 60` | `<ru-text-reveal text="Components that feel tactile." />` |
| Text scramble | `ru-text-scramble` | `text: string = required` | `<ru-text-scramble [text]="title" variant="random" />` |
| Animate height | `[ruAnimateHeight]` | – | `<div ruAnimateHeight>@if (error()) { <p>{{ error() }}</p> }</div>` |
| Layout transition | `[ruLayout]` | – | `<li ruLayout="spring">…</li>` |
| Content swap | `ru-content-swap` | `key: unknown = required`<br>`direction: number = 1`<br>`axis: 'x' \| 'y' = 'x'`<br>`distance: string = '12px'` | `<ru-content-swap [key]="copied()" [direction]="0">` |
| In view and stagger | `[ruInView]`<br>`[ruStagger]` | **RuStagger**<br>`ruStaggerStep: number = 50`<br>`ruStaggerTarget: string = ''` | `<section ruInView>…</section>` |
| Tilt, spotlight, magnetic | `[ruTilt]`<br>`[ruSpotlight]` | **RuTilt**<br>`ruTilt: number = 8` | `<div ruTilt>…</div>` |
| Progressive blur | `ru-progressive-blur` | `side: 'top' \| 'bottom' \| 'left' \| 'right' = 'bottom'`<br>`blur: number = 12` | `<div class="scroll-area"> … <ru-progressive-blur side="bottom" /></div>` |

## Dot matrix

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Dot matrix | `ru-dot-matrix` | `cols: number = 8`<br>`rows: number = 8`<br>`dot: number = 8`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`mask: DotMask \| null = null`<br>`frame: DotFrame \| null = null`<br>`loop: DotLoop \| null = null`<br>`transition: 'auto' \| 'touch' \| 'dissolve' \| 'wave' \| 'scanline' \| 'travel' \| order function = 'auto'`<br>`duration: number = RU_DURATION.morph`<br>`stagger: number = RU_DURATION.morph` | `<ru-dot-matrix [cols]="8" [rows]="8" [frame]="frame" />` |
| Dot text | `ru-dot-text` | `text: string = ''`<br>`font: '5x7' \| '3x5' = '5x7'`<br>`cells: number \| undefined = undefined`<br>`align: 'start' \| 'center' \| 'end' = 'start'`<br>`color: number = 0`<br>`transition: 'auto' \| 'touch' \| 'dissolve' \| 'wave' \| 'scanline' \| 'travel' \| order function = 'auto'`<br>`dot: number = 6`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'` | `<ru-dot-text text="12:45" [cells]="5" />` |
| Dot loader | `ru-dot-loader` | `variant: 'sweep' \| 'pulse' \| 'snake' = 'sweep'`<br>`dot: number = 6`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`label: string = 'Loading'` | `<ru-dot-loader variant="snake" />` |
| Dot progress | `ru-dot-bar`<br>`ru-dot-ring` | **RuDotBar**<br>`cols: number = 24`<br>`rows: number = 2`<br>`dot: number = 6`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 0`<br>from primitive: value, min, max<br>**RuDotRing**<br>`size: number = 15`<br>`dot: number = 6`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 0`<br>`text: string \| undefined = undefined`<br>from primitive: value, min, max | `<ru-dot-ring [value]="60" />` |
| Dot chart | `ru-dot-chart` | `values: readonly number[] = required`<br>`rows: number = 6`<br>`max: number \| undefined = undefined`<br>`dot: number = 12`<br>`gap: number \| undefined = undefined`<br>`aria-label: string \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 1`<br>`accent: number \| null = null`<br>`[(active)]: number \| null = null` | `<ru-dot-chart [values]="week" [accent]="6" />` |
| Dot icon | `ru-dot-icon` | `name: DotIconName = required`<br>`dot: number = 4`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 0`<br>`transition: 'auto' \| 'touch' \| 'dissolve' \| 'wave' \| 'scanline' \| 'travel' \| order function = 'auto'`<br>`label: string \| undefined = undefined` | `<ru-dot-icon name="heart" morph="fade" />` |

## Pixel effects

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Dither | `[ruDither]` as ruDither | `ruDither: 'bayer2' \| 'bayer4' \| 'bayer8' \| 'blue-noise' \| 'floyd-steinberg' \| 'atkinson' = 'atkinson'`<br>`palette: readonly string[] = ['--page', '--gray-600', '--ruby-700', '--fg']`<br>`pixel: number = 2`<br>`trigger: 'none' \| 'view' \| 'hover' \| 'scroll' = 'hover'` | `<figure ruDither="atkinson" trigger="hover"><img src="…" alt="…" /></figure>` |
| ASCII | `[ruAscii]` as ruAscii | `ruAscii: string = built-in ramp`<br>`cell: number = 9`<br>`color: string = 'sampled'`<br>`trigger: 'none' \| 'view' \| 'hover' = 'none'`<br>`pointer: boolean = true` | `<figure ruAscii color="sampled" pointer><img src="…" alt="…" /></figure>` |
| ASCII art | `ru-ascii-art` | `pattern: 'torus' \| 'noise' \| 'wave' = 'noise'`<br>`ramp: string = built-in ramp`<br>`cell: number = 10`<br>`color: string \| readonly string[] = ['--fg-3', '--ruby-900']`<br>`label: string = required` | `<ru-ascii-art pattern="torus" label="Spinning ring" />` |
| Shaders | `[ruPixelFx]` | `ruPixelFx: 'pixelate' \| 'halftone' \| 'crt' = 'halftone'`<br>`cell: number = 7`<br>`color: string = '--fg'`<br>`pointer: boolean = true`<br>`trigger: 'none' \| 'hover' \| 'scroll' = 'none'` | `<figure ruPixelFx="halftone" trigger="scroll" pointer><img src="…" alt="…" /></figure>` |
| Video source | `ru-pixel-playback` | `video: HTMLVideoElement = required` | – |
| Gradient | `canvas[ruGradient]` | `colors: readonly string[] = page to ruby tokens`<br>`grain: number = 0.16`<br>`resolution: number \| undefined = undefined` | `<canvas ruGradient></canvas>` |

## Page-level patterns

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Command menu | `ru-command-menu` as ruCommandMenu<br>`[ruCommandTrigger]`<br>`[ruCommandOption]` | **RuCommandMenu**<br>`commands: readonly RuCommand[] = required`<br>`placeholder: string = 'Search'`<br>`shortcut: string = ''`<br>`recents: number = 4`<br>`storageKey: string = 'ru-command-recent'`<br>`(ran): RuCommand`<br>**RuCommandTrigger**<br>`ruCommandTrigger: RuCommandMenu = required`<br>**RuCommandOption**<br>`ruCommandOption: RuCommandHit = required` | `<ru-command-menu #cmd [commands]="commands" shortcut="mod+k" />` |
| Settings | `ru-settings-section`<br>`ru-settings-row` | **RuSettingsSection**<br>`heading: string = required`<br>`description: string = –`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`loading: boolean = false`<br>**RuSettingsRow**<br>`label: string = required`<br>`description: string = –` | `<ru-settings-section heading="Notifications" description="Where we reach you.">` |
| Page header | `ru-page-header`<br>`[ruPageAction]` | **RuPageHeader**<br>`heading: string = required`<br>`description: string = –`<br>`menu: TemplateRef<any> \| null = null` | `<ru-page-header heading="Issues" description="Everything assigned to the team." [menu]="more">` |
| State view (empty, error, not found) | `ru-state-view` | `heading: string = required`<br>`code: string = ''`<br>`alert: boolean = false` | `<ru-state-view heading="No issues yet">` |
| Onboarding checklist | `ru-onboarding-checklist` | `heading: string = 'Get started'`<br>`steps: readonly RuOnboardingStep[] = required`<br>`look: 'ring' \| 'list' = 'ring'`<br>`(start): RuOnboardingStep` | `<ru-onboarding-checklist heading="Get started" [steps]="steps()" (start)="run($event)" />` |
| Auth form | `ru-auth-form`<br>`[ruAuthBrand]` | **RuAuthForm**<br>`[(mode)]: 'sign-in' \| 'sign-up' = 'sign-in'`<br>`[(step)]: 'details' \| 'code' = 'details'`<br>`surface: 'bare' \| 'raised' \| 'lowered' = 'bare'`<br>`pending: boolean = false`<br>`error: string \| null = null`<br>`codeLength: number = 6`<br>`(requestCode): RuAuthDetails`<br>`(verify): { email: string; code: string }` | `<ru-auth-form [(step)]="step" [pending]="busy()" (requestCode)="send($event)" (verify)="check($event)" />` |
| Save bar | `ru-save-bar` | `dirty: boolean = false`<br>`saving: boolean = false`<br>`note: string = 'Unsaved changes'`<br>`confirmDiscard: boolean = true`<br>`(save): void`<br>`(discard): void` | `<ru-save-bar [dirty]="dirty()" [saving]="saving()" (save)="save()" (discard)="discard()" />` |
| Theme and motion settings | `ru-appearance-settings` | `look: 'tiles' \| 'compact' = 'tiles'` | `<ru-appearance-settings look="compact" />` |

## Showpieces

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Preloaders | `ru-words-preloader`<br>`ru-counter-preloader`<br>`ru-pixel-preloader` | **RuWordsPreloader**<br>`progress: number \| null = null`<br>`(done): void`<br>`words: readonly string[] = HELLO`<br>**RuCounterPreloader**<br>`progress: number \| null = null`<br>`(done): void`<br>`variant: 'corner' \| 'ring' \| 'rise' = 'corner'`<br>**RuPixelPreloader**<br>`progress: number \| null = null`<br>`(done): void`<br>`origin: { x: number; y: number } \| null = null` | `<ru-words-preloader [progress]="loaded()" (done)="ready.set(true)" />` |
| Cursor | `[ruCursor]`<br>`ru-cursor-layer`<br>`ru-cursor-trail` | **RuCursorTrail**<br>`variant: 'photo' \| 'icon' = 'photo'`<br>`images: readonly string[] = []`<br>`icons: readonly RuIconData[] = []`<br>`max: number = 8` | `<section ruCursor>` |
| Motion grid | `ru-motion-grid` | `pattern: 'wave' \| 'ripple' \| 'twinkle' = 'ripple'`<br>`cell: 'tile' \| 'dot' \| 'plus' = 'dot'`<br>`size: number = 12`<br>`gap: number = 6` | `<ru-motion-grid style="height: 220px" />` |
| Dynamic island | `ru-island`<br>`ng-template[ruIslandState]`<br>`ru-waveform` | **RuIsland**<br>`state: string = 'idle'`<br>**RuIslandState**<br>`ruIslandState: string = required`<br>**RuWaveform**<br>`bars: number = 5` | `<ru-island [state]="state()">` |
| Morphing popover | `ru-morph-popover` | `variant: 'pill' \| 'corner' = 'pill'`<br>`label: string = required`<br>`icon: RuIconData = required`<br>`[(open)]: boolean = false` | `<ru-morph-popover label="Share" [icon]="ruShare">…card content…</ru-morph-popover>` |
| Morphing dialog | `ru-morph-dialog` | `variant: 'stack' \| 'split' = 'stack'`<br>`src: string = required`<br>`title: string = required`<br>`meta: string = ''`<br>`[(open)]: boolean = false` | `<ru-morph-dialog src="/cover.jpg" title="Dunes" meta="Pixel study · 2026">…body…</ru-morph-dialog>` |
| Dock | `ru-dock` | `items: readonly RuDockItem[] = required`<br>`(activate): RuDockItem` | `<ru-dock [items]="apps" aria-label="Apps" (activate)="open($event)" />` |

## Page blocks

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Block frame | `ru-block` | `options: RuBlockOptions = –` | `<ru-block eyebrow="Features" heading="Small parts" layout="aside">` |
| Hero | `ru-hero` | `align: 'center' \| 'start' = 'center'` | `<ru-hero>` |
| Feature card | `ru-feature-card` | `heading: string = required`<br>`text: string = ''` | `<ru-feature-card ruBentoItem cols="2" heading="Springs" text="Every toggle lands softly.">` |
| Project grid | `ru-project-grid` | `projects: readonly RuProject[] = required`<br>`look: 'gallery' \| 'covers' \| 'index' = 'gallery'`<br>`cardWidth: string = –`<br>`filters: boolean = true`<br>`linkLabel: string = 'Open project'`<br>`[(picked)]: string[] = []` | `<ru-project-grid heading="Selected work" [projects]="work" look="covers" />` |
| Pricing | `ru-pricing`<br>`ru-price-tier` | **RuPricing**<br>`tiers: readonly RuPriceTier[] = required`<br>`currency: string = 'EUR'`<br>`yearlyNote: string = ''`<br>`[(period)]: 'month' \| 'year' = 'month'`<br>`(choose): RuPriceTier`<br>**RuPriceTierCard**<br>`tier: RuPriceTier = required`<br>`period: 'month' \| 'year' = 'month'`<br>`currency: string = 'EUR'`<br>`(choose): void` | `<ru-pricing heading="Pick a plan" [tiers]="tiers" [(period)]="period" yearlyNote="−20%" (choose)="start($event)" />` |
| Logos and quotes | `ru-logo-strip`<br>`ru-quotes` | **RuLogoStrip**<br>`logos: readonly RuLogo[] = required`<br>`speed: number = 32`<br>**RuQuotes**<br>`quotes: readonly RuQuote[] = required`<br>`speed: number = 24` | `<ru-logo-strip eyebrow="Trusted by" [logos]="clients" />` |
| FAQ | `ru-faq` | `items: readonly RuFaqItem[] = required`<br>`[(value)]: number \| null = null` | `<ru-faq heading="Questions" [items]="faq" />` |
| Call to action | `ru-cta-band` | `look: 'ripple' \| 'ruby' = 'ripple'` | `<ru-cta-band heading="Start building" lede="Free while you try it.">` |
| Footer | `ru-site-footer` | `columns: readonly RuFooterColumn[] = []`<br>`note: string = ''`<br>`layout: 'stacked' \| 'aside' = 'aside'` | `<ru-site-footer [columns]="links" note="© 2026 Ruby Labs">` |

## Charts

| Component | Selector | Inputs, models, outputs | Example |
|---|---|---|---|
| Chart frame | `ru-chart-frame` | – | – |
| Line chart | `ru-line-chart` | `labels: readonly RuChartLabel[] = required`<br>`series: readonly RuChartSeries[] = required` | `<ru-line-chart [labels]="days" [series]="[{ name: 'Requests', values: requests }]" aria-label="Requests per day" />` |
| Area chart | `ru-area-chart` | `labels: readonly RuChartLabel[] = required`<br>`series: readonly RuChartSeries[] = required` | `<ru-area-chart [labels]="days" [series]="byModel" aria-label="Tokens by model" />` |
| Bar chart | `ru-bar-chart` | `labels: readonly RuChartLabel[] = required`<br>`series: readonly RuChartSeries[] = required`<br>`orientation: 'vertical' \| 'horizontal' = 'vertical'`<br>`layout: 'grouped' \| 'stacked' = 'grouped'`<br>`focus: number = –` | `<ru-bar-chart [labels]="weekdays" [series]="[{ name: 'Sessions', values: sessions }]" aria-label="Sessions per weekday" />` |
| Donut chart | `ru-donut-chart` | `aria-label: string \| undefined = undefined`<br>`state: 'ready' \| 'loading' \| 'empty' \| 'error' = 'ready'`<br>`mini: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`[(active)]: number \| null = null`<br>`slices: readonly RuChartSlice[] = required`<br>`label: string = 'Total'` | `<ru-donut-chart [slices]="byModel" label="Tokens" aria-label="Tokens by model" />` |

## Services

All are `providedIn: 'root'`; inject them.

| Service | Members | Example |
|---|---|---|
| `RuMotion` | `speed`: signal index into `RU_SPEEDS` (Instant 0, Swift .55, Brisk .75, Default 1, Calm 1.35, Slow 1.8)<br>`factor`, `instant`: computed<br>`spring`, `bouncy`: CSS `linear()` easings<br>`ms(base)`: base ms × speed | `motion.speed.set(0)` |
| `RuTheme` | `mode`: signal `'system' \| 'light' \| 'dark'`, stored<br>`resolved`: computed `'light' \| 'dark'` | `theme.mode.set('dark')` |
| `RuToaster` | `show(text \| RuToastOptions): RuToastRef` with `dismiss()` and `update()`<br>`promise(task, { loading, success, error }, options?)`<br>Options: `title`, `body`, `status`, `icon`, `action { label, run }`, `placement`, `duration` | `toaster.show({ title: 'Saved', status: 'success' })` |
| `RuHotkeys` | `bind(shortcut, handler, options?)`: returns an unbind function<br>`enter(scope, { modal? })`: returns a leave function<br>`scope`, `active`: computed<br>`labels(shortcut)`, `text(shortcut)`: key labels for the platform | `hotkeys.bind('mod+k', open)` |
| `RuAnnouncer` | `polite(msg)`, `assertive(msg)`, `announce(msg, politeness)`, `clear()` | `announcer.polite('Copied')` |
| `RuBreakpoints` | `isMobile`, `isTablet`, `hover`: signals<br>`pointer`: computed `'fine' \| 'coarse'` | `@if (bp.isMobile()) { … }` |
| `RuScrollLock` | `lock()`: returns an unlock function, counts nested locks<br>`locked`: computed | `const unlock = scrollLock.lock()` |
| `RuShapeAnimator` | Animates shape paths frame by frame for morphs. Used by `ru-fuse` and the showpieces. | – |

## Functions, providers and shape kinds

| Export | What it does |
|---|---|
| `provideShapeKinds({ name: kind })` | Registers shape kinds by name for `[ruShape]="'name'"`. |
| `rectShape`, `notchShape`, `tabsShape`, `badgeNotchShape` | The built-in single-outline kinds. |
| `groupShape`, `bridgeShape`, `edgeNotchShape` | Joins: one outline around several elements, a concave bridge between two, a notch at an edge. Pass the elements with `ruShapeTargets`. For a run of items that fuse and split as their state changes, use `ru-fuse` instead. |
| `provideRuOverlays({ scrollBehavior })` | Sets what open menus, popovers, tooltips and hover cards do when the page scrolls (`'block'`, `'reposition'` or `'close'`) for the part of the app it is provided in. Unset, each float keeps its own default. |
| `skeletonSamples(count, sample)` | Placeholder items so a list or table can lay out rows under `[ruSkeleton]` before data arrives. |
| `springEasing(bounce?)`, `springCurve(bounce?)` | A spring as a CSS `linear()` string, or as a JS curve. |
| `motionBlur(el, duration, amount, axis?)` | The directional blur for travelling elements (motion rule 3). |
| `originFrom(trigger, popup)` | Points a popup's `transform-origin` at its trigger (motion rule 1). |
| `relativeTime(value, now?, style?, locale?)` | The string behind the `ruRelativeTime` pipe. |
| `injectMorph(bounce?, base?)` | The FLIP helper behind the morphing popover and dialog. |
| `chartColor(slot)` | `var(--chart-N)` for series slot 1–8, wrapping after 8; the colour the charts use. |

The calendars and date pickers start the week on Monday. To change it app-wide, provide
ng-primitives' `provideDatePickerConfig({ firstDayOfWeek })`; the pickers pass it on.

Icons are documented in `icons.md`.
