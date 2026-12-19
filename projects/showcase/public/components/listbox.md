---
name: Listbox
group: Pickers
classes: [RubyListbox, RubyOption]
selectors: [ruby-listbox, [rubyOption]]
showcase: /listbox
summary: Pick one or more values from visible options or custom rows. Use Shift for ranges and Ctrl or Command+A to select all.
layer: −1 well with a sunken thumb (`thumb`) or a soft fill (`pill`), none when `bare`
related: [select, combobox, multi-select, option-list, list, segmented-control]
---

# Listbox

## Example structure

```text
div
  ruby-listbox
  p
div
  ruby-listbox
  p
```

A vertical list on the ng-primitives listbox that picks one value or several, with one highlight
that slides between rows and follows the pointer.

## Use it when / not when

- Use it when all options should be visible at once in a fixed place: a settings panel, a filter
  column, an assignee list in a dialog.
- A value picked from a closed control in a form or toolbar: [select](select.md).
- Long lists the user searches by typing: [combobox](combobox.md), or [select](select.md) with `search`.
- Several values shown as removable chips in a field: [multi-select](multi-select.md).
- For links and actions, use [List](list.md). A listbox option chooses a value.
- Two to four mutually exclusive views: [segmented-control](segmented-control.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyListbox, RubyPickOption } from '@reazndev/ruby-ui/pickers';
// imports: [RubyListbox]

statuses: RubyPickOption<string>[] = [
  { value: 'todo', label: 'Todo', hint: '8' },
  { value: 'progress', label: 'In progress', hint: '5' },
];
status = signal<string[]>(['progress']);
labels = [{ value: 'bug', label: 'Bug' }, { value: 'design', label: 'Design' }];
picked = signal<string[]>([]);
```

```html
<ruby-listbox [options]="statuses" [(value)]="status" aria-label="Status" />
<ruby-listbox mode="multiple" [options]="labels" [(value)]="picked" aria-label="Labels" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-listbox` (RubyListbox) | `options: ReadonlyArray<RubyPickOption<T>> = []`<br>`look: 'thumb' \| 'pill' = 'thumb'`<br>`bare: boolean = false`<br>from primitive: id, value, mode, disabled, compareWith<br>`(valueChange): T[]` |
| `[rubyOption]:not(ng-template)` (RubyOption) | `value: T = required`<br>`disabled: boolean = false` |
<!-- api:end -->

## Options

| Option | Looks like | Use it for |
|---|---|---|
| `look="thumb"` (default) | A sunken pill in a −1 well that slides to the picked row; while idle the thumb marks the pick | A short choice in a panel or dialog, like a vertical segmented control |
| `look="pill"` | A soft fill that slides between rows, in a −1 well | A list on the ground or in a popover |
| `mode="multiple"` | Adjacent selections share one continuous fill | Several values; `value` holds all of them |
| `bare` | No surface of its own | A listbox inside another surface |

- `disabled`, `id`, `compareWith` and `mode` come from the ng-primitives listbox.

## Custom rows

Import `RubyListboxImports` from `@reazndev/ruby-ui/pickers` to use both `RubyListbox` and
`RubyOption`. Supply custom rows as children in place of `[options]`.

```html
<ruby-listbox mode="multiple" bare [(value)]="picked" aria-label="Files">
  @for (file of files; track file.id) {
    <div rubyOption [value]="file.id" [disabled]="file.locked">
      <span rubyOptionLabel>{{ file.name }}</span>
      <span rubyOptionHint>{{ file.folder }}</span>
      <span rubyMeta>{{ file.size }}</span>
    </div>
  }
</ruby-listbox>
```

For avatars, import `RubyAvatar` from `@reazndev/ruby-ui/display` and add it to the
component imports alongside `RubyListboxImports`. Put `rubyOptionLead` on the avatar. Typeahead matches `rubyOptionLabel` and ignores
the lead, hint and trailing metadata. Keep buttons and links outside options.

### Migrating from Selectable list

Replace `RubySelectableListImports` from `/data` with `RubyListboxImports` from `/pickers`.
Change `ruby-selectable-list` to `ruby-listbox bare` and keep the existing `rubyOption` rows.
Add `mode="multiple"` for the old default. For `[multiple]="false"`, omit `mode`.
Use `look="pill"` for the old tint and `look="thumb"` for the sunken highlight.
For a dynamic mode, bind `[mode]="multiple() ? 'multiple' : 'single'"`. Replace
`RubySelectableLook` with `RubyListboxLook`.
Replace the `--ruby-selectable-list-*` prefix with `--ruby-list-*` for row styles.

## Patterns

```html
<!-- Single choice in a settings panel -->
<ruby-listbox [options]="people" [(value)]="owner" aria-label="Owner" />

<!-- Several choices, soft look -->
<ruby-listbox look="pill" mode="multiple" [options]="labels" [(value)]="picked" aria-label="Labels" />

<!-- Read-only: shows the value and cannot change -->
<ruby-listbox disabled [options]="statuses" [value]="status()" aria-label="Status" />
```

## Design advice

- Use `thumb` on the ground, in a card or in a dialog. Use `pill` on the ground too.
- Keep labels short. Put quiet trailing text (a count, a shortcut) in `hint`, not in the label.
- Give the list one job per view. Two listboxes side by side compete; use one with clear groups.
- Pick one look per page. Do not mix `thumb` and `pill` lists in the same section.

## Accessibility and motion

- Focus stays on the listbox. Each row exposes its selection through `aria-selected`.
- In multiple mode, Shift-click or Shift+Up/Down selects a range. Ctrl+A or Command+A
  selects all enabled options. Escape clears the selection. Disabled rows stay out of ranges.
- Arrows, Home/End, type-ahead, Enter and Space come from ng-primitives; nothing to add.
- Name the list yourself with `aria-label` (or `aria-labelledby`). It has no default name.
- The highlight follows the pointer to the nearest row, so gaps between rows are never dead.
- Motion: the highlight slides from row to row; the sunken thumb moves with the picked value.
  Durations follow the global speed; nothing to configure.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-listbox-padding` | Padding around the rows | 4px (3px with `look="thumb"`) |
| `--ruby-listbox-radius` | Corner radius of the surface; the G2 shape follows it | `--r-float` (14px), 15px with `look="thumb"` |

Set them on one element, a container or `:root`. Rows share the [List](list.md#restyling) spacing and type variables.
The [option list](option-list.md#restyling) height and radius take precedence when set. See [Restyling](../restyling.md).

## Gotchas

- Keep option values unique. Selection, keyboard focus and row identity use those values.

- `value` is always an array, even for a single choice. Use `signal<string[]>`, not a string.
- A listbox is not a form control: there is no `formControl` or `ngModel`. Bind `[(value)]`.
- `aria-label` is not an input; pass it as a plain attribute, as the showcase does.
- With `thumb`, the thumb is drawn from the picked row when idle. A value that matches no option
  shows no thumb.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyListboxImports, type RubyPickOption } from '@reazndev/ruby-ui/pickers';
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
  imports: [RubyListboxImports],
  templateUrl: './example.html',
})
export class Example {
  protected readonly statuses = STATUSES;
  protected readonly status = signal(['progress']);
  protected readonly status2 = signal(['todo']);
}
```

```html
<div class="col">
  <ruby-listbox
    class="wide"
    [options]="statuses"
    [(value)]="status"
    aria-label="Status"
  />
  <p class="note">{{ status() }}</p>
</div>

<div class="col">
  <ruby-listbox
    class="wide"
    look="pill"
    [options]="statuses"
    [(value)]="status2"
    aria-label="Status"
  />
  <p class="note">{{ status2() }}</p>
</div>
```
