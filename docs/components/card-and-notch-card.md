---
name: Card and notch card
group: Layout and surfaces
classes: [RuCard, RuCardAction]
selectors: [ru-card, [ruCard], [ruCardAction]]
showcase: /lay-card
summary: A 20px panel with header, body and footer slots whose corner can be cut around a corner action; reach for it for any grouped content
layer: +1 raised (`layer="0"` for ground, `layer="-1"` for a recessed field)
related: [surface-and-well, bento-grid, section, stack-cluster-grid]
---

# Card and notch card

A 20px panel with header, body and footer slots. Put a `ruCardAction` button in a corner and the card cuts its outline around it.

## Use it when / not when

- A group of related content: a usage meter, a deploy status, a settings group.
- A card whose main verb sits in a corner (add, open): `ruCardAction`, which notches the card.
- Mixed-size tiles on one grid: [bento-grid](bento-grid.md).
- A box with no header, footer or corner action (a custom tile, a tray): [surface-and-well](surface-and-well.md).
- A floating panel such as a menu or dialog is not a card. It sits on +2.

## Quick start

```ts
import { RuCard, RuCardAction, RuIconButton, ruPlus } from '@reazndev/ruby-ui';
// imports: [RuCard, RuCardAction, RuIconButton]
```

```html
<ru-card>
  <div ruCardHeader>Usage</div>
  <span>12,480 of 20,000 credits</span>
  <div ruCardFooter>Resets in 9 days</div>
</ru-card>

<ru-card>
  <div ruCardHeader>Credits</div>
  <span>12,480</span>
  <button ruCardAction ruIconButton round variant="raised" [icon]="ruPlus" aria-label="Add credits"></button>
</ru-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-card, [ruCard]` (RuCard) | `layer: -1 \| 0 \| 1 = 1`<br>`interactive: boolean = false`<br>`notch: 'top-left' \| 'top-right' \| 'bottom-right' \| 'bottom-left' = 'top-right'`<br>`notchTarget: HTMLElement \| null = null` |
| `[ruCardAction]` (RuCardAction) | – |
<!-- api:end -->

## Options

| Input | Values, default | Use it for |
|---|---|---|
| `layer` | `1` (default), `0`, `-1` | `1` raised on a page; `0` ground for a card inside a raised container; `-1` a recessed field for secondary or not-yet-live content, such as a draft |
| `interactive` | `false` | The whole card is the target: hover tightens the outline and shadow without moving, press goes down |
| `notch` | `top-right` (default), `top-left`, `bottom-right`, `bottom-left` | The corner the action sits in |
| `notchTarget` | `null` | An element outside the card to notch around, such as a hub shared by two cards |

CSS: `--card-pad`, `--card-gap` space the slots; `--card-action` is the header room kept for a top
corner action; `--notch-gap` and `--notch-shoulder` tune the cut.

## Patterns

```html
<!-- Clickable card: the whole card is the link -->
<a ruCard interactive href="/projects/ruby-ui">
  <div ruCardHeader>Ruby UI</div>
  <span>Angular components with G2 corners.</span>
</a>

<!-- Inset content inside a card uses a well, not another card -->
<ru-card>
  <div ruCardHeader>Usage</div>
  <div ruWell>…meter…</div>
</ru-card>

<!-- Notch around a hub button that you place over the corner yourself -->
<button #hub ruIconButton round variant="raised" [icon]="ruPlus" aria-label="New"></button>
<ru-card notch="bottom-right" [notchTarget]="hub">…</ru-card>
```

## Design advice

- Cards sit on the page at +1 by default. Use `layer="0"` for secondary cards in a raised container.
- Don't put a raised card on a raised card. Inset content goes in a [well](surface-and-well.md).
- Use a corner action only for the card's main verb. Other actions go in the footer.
- Keep the header to one line. A top corner action takes room from it.
- Use `interactive` only when the whole card is the target. With several targets inside, leave it off.

## Accessibility and motion

- A card is a `div` with no role. Make the target a real link or button: `<a ruCard interactive>`
  keeps link semantics; `interactive` on a `div` gives hover and press but no role or key action.
- Icon-only corner actions need an `aria-label` (the icon button requires it).
- Keyboard focus draws the card's G2 ring on the surface.
- On an `interactive` card, hover brightens and sinks 0.5px with a tighter shadow, and press moves
  1px down. Nothing lifts.

## Gotchas

- `layer` takes only 0 or 1; any other value becomes +1. For +2 use `[ruSurface]="2"` from
  [surface-and-well](surface-and-well.md).
- No notch without a target. The corner stays plain unless there is a `ruCardAction` child or a
  `notchTarget`.
- `ruCardAction` must be a direct child of `<ru-card>`. A button nested in a `div` is not projected
  and does not notch the card.
- The header keeps `--card-action` (38px by default) of room on a top corner, so long header text
  stops early. Shorten it.
- The card fills its height and its footer sits at the bottom only when the card is taller than its
  content. Size the card from its grid or parent.
