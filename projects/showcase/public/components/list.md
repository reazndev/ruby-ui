---
name: List
group: Disclosure and lists
classes: [RubyList, RubyListItem]
selectors: [ruby-list, [rubyListItem], ruby-list-item]
showcase: /list
summary: A vertical list of rows with lead, title, meta and trail slots, for navigation menus and picked-one rows that do not need keyboard selection
layer: −1 for the selected row, −2 inside a tray
related: [listbox, sidebar, accordion, description-list, menu]
---

# List

## Example structure

```text
ruby-list
  button rubyListItem
    ruby-icon rubyLead
    span rubyMeta
```

A column of rows with a hover fill that follows the pointer and a selected row on a sunken thumb
that slides from row to row. Only rows that act (`<a rubyListItem>` or `<button rubyListItem>`)
light up on hover; display rows stay still.

## Use it when / not when

- Use it for a column of rows that navigate or act: a sidebar section, a set of inboxes, recent
  items, a settings index.
- Rows the user picks with the keyboard, or several at once: [listbox](listbox.md).
- Long lists that need to scroll cheaply: [virtual-list](virtual-list.md).
- Rows that reorder by dragging: [sortable-list](sortable-list.md).
- Commands in a floating panel: [menu](menu.md).
- Titled sections that expand in place: [accordion](accordion.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyListImports } from '@reazndev/ruby-ui/display';
import { RubyIcon, rubyInbox, rubyStar } from '@reazndev/ruby-ui/icons';
// imports: [RubyListImports, RubyIcon]

// In the component
protected readonly view = signal('inbox');
protected readonly rubyInbox = rubyInbox;
protected readonly rubyStar = rubyStar;
```

```html
<ruby-list>
  <button rubyListItem [selected]="view() === 'inbox'" (click)="view.set('inbox')">
    <ruby-icon rubyLead [icon]="rubyInbox" />Inbox<span rubyMeta>12</span>
  </button>
  <button rubyListItem [selected]="view() === 'starred'" (click)="view.set('starred')">
    <ruby-icon rubyLead [icon]="rubyStar" />Starred<span rubyMeta>7</span>
  </button>
</ruby-list>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-list` (RubyList) | `look: 'plain' \| 'tray' = 'plain'` |
| `[rubyListItem], ruby-list-item` (RubyListItem) | `selected: boolean = false` |
<!-- api:end -->

## Options

| Look | Looks like | Use it for |
|---|---|---|
| `plain` (default) | Rows on the surrounding surface; the selected row is a sunken thumb | Sidebars, navigation columns, anything on a card or ground |
| `tray` | Rows in a recessed well; the selected row sits one layer deeper | Lists inside a panel, or where the list needs its own edge |

- Slots on each row: `rubyLead` (icon or avatar before the title), the default slot (title),
  `rubyMeta` (a quiet value such as a count) and `rubyTrail` (an action or chevron at the end).
- `[rubySkeleton]="loading"` on `ruby-list` draws the rows as bones while data loads.

## Patterns

```ts
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { rubyFile, rubyChevronRight } from '@reazndev/ruby-ui/icons';
// imports: [RubyAutoSkeleton]

// In the component
protected readonly rubyFile = rubyFile;
protected readonly rubyChevronRight = rubyChevronRight;
```

```html
<!-- Navigation: links, so the browser handles routing -->
<ruby-list look="tray">
  <a rubyListItem href="/inbox" [selected]="active === 'inbox'">
    <ruby-icon rubyLead [icon]="rubyInbox" />Inbox<span rubyMeta>12</span>
  </a>
</ruby-list>

<!-- Row with a trailing action -->
<ruby-list>
  @for (f of recent; track f.id) {
    <button rubyListItem (click)="open(f)">
      <ruby-icon rubyLead [icon]="rubyFile" />{{ f.name }}
      <ruby-icon rubyTrail [icon]="rubyChevronRight" />
    </button>
  }
</ruby-list>

<!-- Loading placeholder rows -->
<ruby-list [rubySkeleton]="loading()">
  @for (n of items(); track n.id) {
    <button rubyListItem>{{ n.title }}<span rubyMeta>{{ n.count }}</span></button>
  }
</ruby-list>
```

## Design advice

- Use one `ruby-list` per group. Put a small label above each group rather than one long list.
- Keep row titles short; long titles push the meta out of view.
- Use `rubyMeta` for counts and timestamps, not for a second line of text.
- Don't nest buttons inside a row. One row is one element; put the action in `rubyTrail` or make
  the row itself the action.
- Pick `plain` unless the list sits in a panel with its own surface; then `tray` keeps it readable.

## Accessibility and motion

- The list adds no role and no keyboard handling. Each row is the element you give it: a link for
  navigation, a button for actions. Set roles yourself (`role="list"` and `role="listitem"` when
  the rows are not links or buttons).
- `selected` only paints the row. Set `aria-current` on the active link yourself.
- Motion: the hover fill goes to the nearest row with no gaps between rows. The selected thumb
  slides to the new row, and link and button rows push in a little when pressed. Long titles fade
  out at the edge instead of ending in "…". Everything follows the global speed.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-list-row-height` | Minimum row height | 44px |
| `--ruby-list-row-radius` | Row corner radius | 12px; `--r-card` minus 4px in the tray |
| `--ruby-list-padding` | Left and right padding of each row | 12px |
| `--ruby-list-gap` | Space between rows | 2px |
| `--ruby-list-font-size` | Title size | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `selected` is an input on each row, not on `ruby-list`. Keep exactly one row true for a single
  selection.
- If several rows are `selected`, only the first one gets the thumb.
- Keyboard selection is not built in. For arrow-key selection or multi-select, use the
  listbox instead of adding key handlers here.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyListImports, type RubyListLook } from '@reazndev/ruby-ui/display';
import {
  RubyIcon,
  type RubyIconData,
  rubyInbox,
  rubyStar,
  rubyUser,
  rubyUsers,
} from '@reazndev/ruby-ui/icons';

interface Row {
  title: string;
  icon: RubyIconData;
  count: number;
}

const NAV: Row[] = [
  { title: 'Inbox', icon: rubyInbox, count: 12 },
  { title: 'My issues', icon: rubyUser, count: 4 },
  { title: 'Starred', icon: rubyStar, count: 7 },
  { title: 'Team', icon: rubyUsers, count: 28 },
];

@Component({
  selector: 'app-example',
  imports: [RubyListImports, RubyIcon],
  templateUrl: './example.html',
})
export class Example {
  protected readonly looks: Array<{ look: RubyListLook; label: string }> = [
    { look: 'plain', label: 'Sunken selection · default' },
    { look: 'tray', label: 'Tray rows' },
  ];
  protected readonly nav = NAV;
  protected readonly selected = signal([0, 1]);
  protected select(list: number, row: number): void {
    this.selected.update((all) => all.map((r, i) => (i === list ? row : r)));
  }
}
```

```html
@for (o of looks; track o.look; let v = $index) {

    <ruby-list
      class="demo"
      [look]="o.look"
    >
      @for (n of nav; track n.title; let i = $index) {
        <button
          rubyListItem
          [selected]="selected()[v] === i"
          (click)="select(v, i)"
        >
          <ruby-icon
            rubyLead
            [icon]="n.icon"
          />{{ n.title }}<span rubyMeta>{{ n.count }}</span>
        </button>
      }
    </ruby-list>

}
```
