---
name: Empty state block
group: Feedback and status
classes: [RuEmptyState]
selectors: [ru-empty-state]
showcase: /fb-empty-state
summary: An icon, one line and one optional action for an empty list, table or panel; use it inside a component, and state view for a whole page
layer: -2 (well) or none (badge and row)
related: [state-view, line-chart, list, table, card-and-notch-card, surface-and-well, button]
---

# Empty state block

What an empty list, panel or drop area shows: one icon, one line of text and one projected action,
stacked in a well or laid out in a row.

## Use it when / not when

- An empty list, table, panel or drop area inside a page.
- A whole page that is empty or failed to load: [state-view](state-view.md).
- A chart with no data: give the chart `state="empty"` and it shows its own "No data" message
  (see [line-chart](line-chart.md)).
- A notice about something that happened: [banner](banner.md) or [inline-alert](inline-alert.md).

## Quick start

```ts
import { RuButton, RuEmptyState, ruInbox, ruPlus } from '@reazndev/ruby-ui';
// imports: [RuEmptyState, RuButton]
```

```html
<ru-empty-state [icon]="ruInbox" text="No issues yet">
  <button ruButton variant="primary" [icon]="ruPlus">New issue</button>
</ru-empty-state>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-empty-state` | `icon: RuIconData = required`<br>`text: string = required`<br>`variant: 'badge' \| 'well' \| 'row' = 'well'` |
<!-- api:end -->

## Options

| `variant` | Looks like | Use it for |
|---|---|---|
| `well` (default) | Icon, line and action stacked and centered in a recessed −1 well | An empty panel or drop area |
| `badge` | The same stack on the ground, with the icon in a raised disc | An empty page section without a tray |
| `row` | Icon, line and action on one line | An empty list inside a card |

`icon` and `text` are required. The action is whatever you project; leave the content out for no action.

## Patterns

```html
<!-- Empty list inside a card: one line, secondary action -->
<ru-card>
  <ru-empty-state variant="row" [icon]="ruInbox" text="No invoices">
    <button ruButton size="sm" [icon]="ruPlus">Create invoice</button>
  </ru-empty-state>
</ru-card>

<!-- Filters removed everything: no action needed -->
<ru-empty-state [icon]="ruInbox" text="Nothing matches these filters" />
```

## Design advice

- One icon, one sentence, one action. The action is the way out: create, import, or clear the filters.
- Say why it is empty and what fixes it. "No matches. Clear filters." beats "Nothing here".
- Use `primary` for a first-time empty state. Inside a card, `secondary` keeps the empty state quiet.
- Don't use it for errors. A failed load needs a message and a retry: see [state-view](state-view.md).
- Show one empty state per panel, not one per section.

## Accessibility and motion

- The text is a paragraph, not a heading. Put a heading above the block if the section needs one.
- The projected action is an ordinary button and keeps its own keyboard behavior.
- The block adds no motion. It appears with whatever renders it.

## Gotchas

- `icon` and `text` are required inputs. Leave either out and the component fails.
- `well` is recessed (−1), so it reads on the ground and on cards. `badge` and `row` paint nothing,
  so they take the color of the surface they sit on.
- `row` puts the action on the same line as the text. Use one short action there.
