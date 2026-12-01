---
name: Chip
group: Data display
classes: [RuChip]
selectors: [ru-chip]
showcase: /disp-chip
summary: A compact pill label for a tag, filter or person, optionally removable; reach for it when the user adds, filters or removes labels
layer: −1 field (sunken, default), +1 raised (raised), none (tint)
related: [badge, tag-input, multi-select, avatar, toggle-button]
---

# Chip

A compact pill label with an optional remove button; removal plays the chip out before the list
drops it.

## Use it when / not when

- Use it for tags, filters, applied values and labels the user can remove.
- Typing new tags into a field: [tag-input](tag-input.md), which holds chips inside.
- Picking many options from a list: [multi-select](multi-select.md).
- A count or a short status with no removal: [badge](badge.md).
- A chip that toggles on and off: [toggle-button](toggle-button.md). A plain chip is text, not a control.

## Quick start

```ts
import { RuChip } from '@reazndev/ruby-ui';
// imports: [RuChip]
// drop(tag) removes the tag from your list
```

```html
<ru-chip variant="tint" tone="info" removable (removed)="drop(tag)">{{ tag }}</ru-chip>
<ru-chip>Draft</ru-chip>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-chip` | `variant: 'sunken' \| 'raised' \| 'tint' = 'sunken'`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'`<br>`removable: boolean = false`<br>`removeLabel: string = 'Remove'`<br>`(removed): void` |
<!-- api:end -->

## Options

| Variant | Looks like | Use it for |
|---|---|---|
| `sunken` (default) | −1 field pill, quiet text | Filters, tags, neutral labels |
| `raised` | +1 control pill | Chips that sit in a toolbar and read as controls |
| `tint` | Pill tinted in `tone` | Categories and statuses where colour helps: Bug, Ready |

- `tone`: only `tint` uses it. `sunken` and `raised` ignore it.
- `removable`: adds the remove button. `removeLabel` sets its accessible name (default "Remove");
  set it per chip, such as "Remove Bug".
- `removed`: fires after the chip has played out. Drop the item from your list here.
- A leading avatar or icon: project it with the `ruLead` attribute, such as `<ru-avatar ruLead ... />`.

## Patterns

```html
<!-- Removable tags: track by a stable key, name each remove button -->
@for (t of tags(); track t.label) {
  <ru-chip variant="tint" [tone]="t.tone" removable [removeLabel]="'Remove ' + t.label" (removed)="drop(t.label)">
    {{ t.label }}
  </ru-chip>
}

<!-- A person as the leading mark -->
<ru-chip><ru-avatar ruLead name="Ada Lovelace" [size]="20" />Ada</ru-chip>

<!-- Read-only status: tint, not removable -->
<ru-chip variant="tint" tone="success">Ready</ru-chip>
```

## Design advice

- Put chips in a wrapping flex row with a gap (the showcase uses 8px).
- Use `tint` for categories and statuses, `sunken` for tags and filters, and `raised` only for chips
  that act as controls in a toolbar.
- Keep labels short. A long label truncates with an ellipsis when its container is narrow.
- Make `removable` true only when the data really can drop the item.

## Accessibility and motion

- The remove control is a real button with the `removeLabel` name. Keyboard removal moves focus to the
  next chip's remove button, else the previous one. With no neighbour, focus is not moved.
- A non-removable chip is plain text: no role, no focus.
- Motion: removal folds the chip to zero width with a fade, a slight shrink and a blur, so the chips
  after it slide along. At Instant it removes at once. Durations follow the global speed.

## Gotchas

- The chip does not remove itself. `removed` fires after the animation; if the handler does not drop
  the item, the chip stays, with pointer events off.
- `tone` has no effect on `sunken` or `raised` chips.
- The default `removeLabel` is generic ("Remove"); set a name per chip for screen readers.
