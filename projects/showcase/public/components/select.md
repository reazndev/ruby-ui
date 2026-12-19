---
name: Select
group: Pickers
classes: [RubySelect, RubyOptionTemplate]
selectors: [ruby-select, ng-template[rubyOption]]
showcase: /select
summary: A button that opens a list to pick one value; reach for it for a short choice in a form or toolbar
layer: −1 trigger (`field`), −2 list well that slides out from under it
related: [listbox, combobox, multi-select, date-picker, segmented-control]
---

# Select

## Example structure

```text
div
  ruby-select
  p
```

A −1 field with a chevron that opens a list to pick one value, on the ng-primitives select, with an optional
search field and skeleton rows while options load. The list is a sunken well as wide as the trigger. It
slides up or down from under the trigger. The edge next to the trigger stays in place.

The combobox reports its disabled state to screen readers.

## Use it when / not when

- Use it for one value from a list the user can scan: status, priority, owner, region.
- Few options, all visible at once, in a page or panel: [listbox](listbox.md) or
  [segmented-control](segmented-control.md).
- The user must type to find an option in a long list: [combobox](combobox.md).
- Choose several existing values with [Multi-select](multi-select.md).
- Let people enter new values with [Tag input](tag-input.md).
- A date: [date-picker](date-picker.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubySelect, RubyPickOption } from '@reazndev/ruby-ui/pickers';
// imports: [RubySelect]

statuses: RubyPickOption<string>[] = [
  { value: 'todo', label: 'Todo', hint: '8' },
  { value: 'progress', label: 'In progress', hint: '5' },
];
status = signal<string | undefined>(undefined); // undefined shows the placeholder
```

```html
<ruby-select [options]="statuses" [(value)]="status" placeholder="Status" aria-label="Status" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-select` (RubySelect) | `disabled: boolean = false`<br>`(touch): void`<br>`options: ReadonlyArray<RubyPickOption<T>> = required`<br>`[(value)]: T \| undefined = undefined`<br>`compareWith: (a: T \| undefined, b: T \| undefined) => boolean = Object.is`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`[(open)]: boolean = false`<br>`look: 'field' \| 'quiet' = 'field'`<br>`label: string = –`<br>`placeholder: string = 'Select'`<br>`search: boolean = false`<br>`searchPlaceholder: string = 'Search'`<br>`loading: boolean = false` |
| `ng-template[rubyOption]` (RubyOptionTemplate) | – |
<!-- api:end -->

## Options

| Option | Looks like | Use it for |
|---|---|---|
| `look="field"` (default) | A −1 field with a chevron, like a text field | Forms, dialogs, and controls on the ground |
| `look="quiet"` | No paint until hovered or open | Toolbars and other dense rows |
| `label` | A quiet name at the start of the field, the value at the end beside the chevron | A select with no label above it: sidebars, settings rows, toolbars |
| `search` | A search field on top of the list; results ranked like the combobox | Lists longer than one screen |
| `loading` | Skeleton rows in the open list; the trigger keeps its width | Options still being fetched |

- `placeholder` defaults to "Select"; `searchPlaceholder` to "Search".
- The trigger centres the selected label beside its icon. Each option can also show a trailing `hint` in the list.
- Bind `[(open)]` to open or close the list from code. Listen to `(openChange)` to track the list without setting its state.
- `placement` opens the list below (`bottom-start`, the default) or above (`top-start`) the field. The list is as wide as the field, so `-start`, `-end` and centred look the same unless the field is narrower than the list.
  When you zoom in and pan, the list stays aligned with the field.

## Patterns

### Grouped options and custom rows

Give adjacent options a `group` string to show one heading above them. Keep values unique.
For a custom row, import `RubyOptionTemplate` from `@reazndev/ruby-ui/pickers` alongside
the picker. The template receives the option and a `selected` boolean. Keep interactive
controls outside the row so the picker can manage keyboard focus.

```html
<ruby-select [options]="statuses" [(value)]="status" aria-label="Status">
  <ng-template rubyOption let-option let-picked="selected">
    <span [class.active]="picked">{{ option.label }}</span>
  </ng-template>
</ruby-select>
```

The same template and group field work with combobox and multi-select.
For the platform menu on a phone, use [a native select inside a field](field.md#patterns).

```html
<!-- Toolbar: quiet until hovered -->
<ruby-select look="quiet" [options]="statuses" [(value)]="status" aria-label="Status" />

<!-- No label above it: name it inside the field -->
<ruby-select label="Motion speed" [options]="speeds" [(value)]="speed" aria-label="Motion speed" />

<!-- Long list with a filter -->
<ruby-select search [options]="people" [(value)]="owner" placeholder="Owner" aria-label="Owner" />

<!-- Options arriving from a request -->
<ruby-select [loading]="loadingPeople()" [options]="people" placeholder="Owner" aria-label="Owner" />

<!-- Reactive form, or a signal form -->
<ruby-select [options]="statuses" formControlName="status" aria-label="Status" />
<ruby-select [options]="statuses" [formField]="issue.status" aria-label="Status" />
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-select [options]="statuses" name="status" [(ngModel)]="status" aria-label="Status" />
```

## Design advice

- Use `field` in forms and dialogs. Use `quiet` only in toolbars and other dense rows.
- Set `placeholder` to the field's name ("Status", "Owner"), so an empty trigger still reads.
- Keep option labels short. Use `hint` for quiet trailing text instead of longer labels.
- Turn on `search` when the list outgrows one screen, not by default.

## Accessibility and motion

- In forced colors a system outline marks the edge of the trigger.
- The field keeps its focus ring while the list is open. On touchscreens the trigger has a minimum target height of 40px.
- Enter, Space, arrows, Home/End and Escape come from ng-primitives; focus returns to the trigger on
  close.
- Name the trigger with `aria-label`. With `search`, the list is named after it.
- Type letters on the closed trigger to pick the matching option. With `search`, typing opens the
  list with those letters as the query.
- The trigger's focus ring hides while the list is open; the highlighted row shows where focus is.
- Motion: the well grows out from under the trigger and slides back under it on close; rows past
  its growing edge fade instead of being cut. One highlight slides between rows; the picked row
  shows its label in bold, with no check mark. Durations follow the global speed; at Instant the list appears at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-select-height` | Height of the trigger | `--h-md` (34px) |
| `--ruby-select-padding` | Left and right padding of the trigger | 14px left, 10px right |
| `--ruby-select-gap` | Space between the trigger's icon, value and chevron | 8px |
| `--ruby-select-radius` | Corner radius of the trigger; the G2 shape follows it | `--r` (pill) |
| `--ruby-select-font-size` | Size of the trigger's text | 14px |

Set them on one element, a container or `:root`. The list panel and its rows take the [option
list](option-list.md#restyling) variables. See [Restyling](../restyling.md).

## Gotchas

- A standalone `[(value)]` can use `undefined` for no selection. For Angular signal forms,
  initialize the model property with `null`, for example `signal({ role: null as string | null })`.
  An optional property can make `form.role` undefined, which breaks `[formField]`.
- It works with `[(value)]`, reactive and template forms, and signal forms (`[formField]`). A form
  that disables the control disables the trigger, and leaving the control marks it touched. Moving into its search field keeps it untouched.
- For object values, pass `compareWith` so a value from the form matches its option.
- The search text clears each time the list closes.
- `loading` shows fixed sample rows, so the list keeps a steady height when real options arrive.
- The list is exactly as wide as the trigger, `search` included. Give the trigger a width that fits
  the longest option; longer labels fade out at the edge.
- With no room below, the list opens upward, out from under the trigger's top half.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubySelect, type RubyPickOption } from '@reazndev/ruby-ui/pickers';
import {
  rubyCircle,
  rubyCircleCheck,
  rubyCircleX,
  rubyClock,
  rubyLoaderCircle,
} from '@reazndev/ruby-ui/icons';

const STATUSES: Array<RubyPickOption<string>> = [
  { value: 'backlog', label: 'Backlog', icon: rubyCircle, hint: '12' },
  { value: 'todo', label: 'Todo', icon: rubyClock, hint: '8' },
  { value: 'progress', label: 'In progress', icon: rubyLoaderCircle, hint: '5' },
  { value: 'done', label: 'Done', icon: rubyCircleCheck, hint: '31' },
  { value: 'canceled', label: 'Canceled', icon: rubyCircleX, hint: '2', disabled: true },
];

@Component({
  selector: 'app-example',
  imports: [RubySelect],
  templateUrl: './example.html',
})
export class Example {
  protected readonly statuses = STATUSES;
  protected readonly status = signal<string | undefined>('progress');
}
```

```html
<div class="col">
  <ruby-select
    [options]="statuses"
    [(value)]="status"
    aria-label="Status"
  />
  <p class="note">{{ status() }}</p>
</div>
```
