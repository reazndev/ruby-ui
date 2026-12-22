---
name: Empty state block
group: Feedback and status
classes: [RubyEmptyState]
selectors: [ruby-empty-state]
showcase: /empty-state
summary: A short message with an optional icon and action for an empty list, panel or page
layer: −1 (well) or none (badge and row)
related: [line-chart, list, table, card-and-notch-card, surface-and-well, button]
---

# Empty state block

What an empty list, panel or drop area shows: a message with an optional icon and action,
stacked in a [well](../terms.md#well) or laid out in a row.

## Use it when / not when

- An empty list, table, panel or drop area inside a page.
- For a missing page, put a heading above the message and project a link back to the app.
- A chart with no data: give the chart `state="empty"` and it shows its own "No data" message
  (see [line-chart](line-chart.md)).
- A notice about something that happened: [banner](banner.md) or [inline-alert](inline-alert.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { RubyEmptyState } from '@reazndev/ruby-ui/empty-state';
import { rubyInbox, rubyPlus } from '@reazndev/ruby-ui/icons';
// imports: [RubyEmptyState, RubyButtonImports]

// In the component
protected readonly rubyInbox = rubyInbox;
protected readonly rubyPlus = rubyPlus;
```

```html
<ruby-empty-state [icon]="rubyInbox" text="No issues yet">
  <button rubyButton variant="primary" [icon]="rubyPlus">New issue</button>
</ruby-empty-state>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-empty-state` | `icon: RubyIconData = –`<br>`text: string = ''`<br>`heading: string = –`<br>`description: string = –`<br>`variant: 'badge' \| 'well' \| 'row' = 'well'` |
<!-- api:end -->

## Options

| `variant` | Looks like | Use it for |
|---|---|---|
| `well` (default) | Icon, line and action stacked and centered in a recessed −1 well | An empty panel or drop area |
| `badge` | The same stack on the ground, with the icon in a raised disc | An empty page section without a tray |
| `row` | Icon, line and action on one line; below 480px the action takes its own line | An empty list inside a card |

Use `heading` for the main line. The original `text` input still works when you omit `heading`. Add `description` for a short explanation underneath. Pass `icon` for a symbol and project a button or link for the action.

## Patterns

```ts
import { RubyCardImports } from '@reazndev/ruby-ui/card';
// imports: [RubyCardImports]
```

```html
<!-- Empty list inside a card: one line, secondary action -->
<ruby-card>
  <ruby-empty-state variant="row" [icon]="rubyInbox" text="No invoices">
    <button rubyButton size="sm" [icon]="rubyPlus">Create invoice</button>
  </ruby-empty-state>
</ruby-card>

<!-- Filters removed everything: no action needed -->
<ruby-empty-state [icon]="rubyInbox" text="Nothing matches these filters" />
```

## Design advice

- One icon, one sentence, one action. The action is the way out: create, import, or clear the filters.
- Say why it is empty and what fixes it. "No matches. Clear filters." beats "Nothing here".
- Use `primary` for a first-time empty state. Inside a card, `secondary` keeps the empty state quiet.
- If loading fails, use `variant="row"` with `role="alert"` and a Retry button.
- Show one empty state per panel, not one per section.

## Accessibility and motion

- The text is a paragraph, not a heading. Put a heading above the block if the section needs one.
- The projected action is an ordinary button and keeps its own keyboard behavior.
- The block adds no motion. It appears with whatever renders it.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-empty-state-block-gap` | Space between the icon, text and action | 14px, 12px (well and row) |
| `--ruby-empty-state-block-radius` | Corner radius of the well; the G2 shape follows it | `--r-card` (20px) |
| `--ruby-empty-state-block-font-size` | Text size | 14px |
| `--ruby-empty-state-block-icon-size` | Icon size | 20px, 28px (well), 16px (row) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `well` is recessed (−1), so it reads on the ground and on cards. `badge` and `row` paint nothing,
  so they take the color of the surface they sit on.
- `row` puts the action on the same line as the text, or under it on a phone. Use one short action
  there. The icon stays level with the first line of text.
