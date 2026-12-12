---
name: List
group: Disclosure and lists
classes: [RuList, RuListItem]
selectors: [ru-list, [ruListItem], ru-list-item]
showcase: /disp-list
summary: A vertical list of rows with lead, title, meta and trail slots, for navigation menus and picked-one rows that do not need keyboard selection
layer: +1 (the selected row's thumb), −1 well in the tray look
related: [selectable-list, sidebar, accordion, description-list, menu]
---

# List

A column of rows with a hover fill that follows the pointer and a selected row on a sunken thumb
that slides from row to row.

## Use it when / not when

- Use it for a column of rows that navigate or act: a sidebar section, a set of inboxes, recent
  items, a settings index.
- Rows the user picks with the keyboard, or several at once: [selectable-list](selectable-list.md).
- Long lists that need to scroll cheaply: [virtual-list](virtual-list.md).
- Rows that reorder by dragging: [sortable-list](sortable-list.md).
- Commands in a floating panel: [menu](menu.md).
- Titled sections that expand in place: [accordion](accordion.md).

## Quick start

```ts
import { RuIcon, RuList, RuListItem, ruInbox, ruStar } from '@reazndev/ruby-ui';
// imports: [RuList, RuListItem, RuIcon]
```

```html
<ru-list>
  <button ruListItem [selected]="view() === 'inbox'" (click)="view.set('inbox')">
    <ru-icon ruLead [icon]="ruInbox" />Inbox<span ruMeta>12</span>
  </button>
  <button ruListItem [selected]="view() === 'starred'" (click)="view.set('starred')">
    <ru-icon ruLead [icon]="ruStar" />Starred<span ruMeta>7</span>
  </button>
</ru-list>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-list` (RuList) | `look: 'plain' \| 'tray' = 'plain'` |
| `[ruListItem], ru-list-item` (RuListItem) | `selected: boolean = false` |
<!-- api:end -->

## Options

| Look | Looks like | Use it for |
|---|---|---|
| `plain` (default) | Rows on the surrounding surface; the selected row is a sunken thumb | Sidebars, navigation columns, anything on a card or ground |
| `tray` | Rows in a recessed well; the selected row rises out of it | Lists inside a panel, or where the list needs its own edge |

- Slots on each row: `ruLead` (icon or avatar before the title), the default slot (title),
  `ruMeta` (a quiet value such as a count) and `ruTrail` (an action or chevron at the end).
- `[ruSkeleton]="loading"` on `ru-list` draws the rows as bones while data loads.

## Patterns

```html
<!-- Navigation: links, so the browser handles routing -->
<ru-list look="tray">
  <a ruListItem href="/inbox" [selected]="active === 'inbox'">
    <ru-icon ruLead [icon]="ruInbox" />Inbox<span ruMeta>12</span>
  </a>
</ru-list>

<!-- Row with a trailing action -->
<ru-list>
  @for (f of recent; track f.id) {
    <button ruListItem (click)="open(f)">
      <ru-icon ruLead [icon]="ruFile" />{{ f.name }}
      <ru-icon ruTrail [icon]="ruChevronRight" />
    </button>
  }
</ru-list>

<!-- Loading placeholder rows -->
<ru-list [ruSkeleton]="loading()">
  @for (n of items(); track n.id) {
    <button ruListItem>{{ n.title }}<span ruMeta>{{ n.count }}</span></button>
  }
</ru-list>
```

## Design advice

- Use one `ru-list` per group. Put a small label above each group rather than one long list.
- Keep row titles short; long titles push the meta out of view.
- Use `ruMeta` for counts and timestamps, not for a second line of text.
- Don't nest buttons inside a row. One row is one element; put the action in `ruTrail` or make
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

## Gotchas

- `selected` is an input on each row, not on `ru-list`. Keep exactly one row true for a single
  selection.
- If several rows are `selected`, only the first one gets the thumb.
- Keyboard selection is not built in. For arrow-key selection or multi-select, use the
  selectable list instead of adding key handlers here.
