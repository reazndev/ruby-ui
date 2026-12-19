---
name: Card and notch card
group: Layout and surfaces
classes: [RubyCard, RubyCardAction]
selectors: [ruby-card, [rubyCard], [rubyCardAction]]
showcase: /card
summary: A 20px panel with header, body and footer slots whose corner can be cut around a corner action; reach for it for any grouped content
layer: −1 (default; `layer="0"` for ground)
related: [surface-and-well, stack-cluster-grid, section]
---

# Card and notch card

## Example structure

```text
ruby-card
  div rubyCardHeader
    ruby-icon
  span
  span
  div rubyCardFooter
    span
      span
      span
ruby-card
  div rubyCardHeader
    span
  div rubySurface
    span
    span
```

A 20px panel with header, body and footer slots. Put a `rubyCardAction` button in a corner and the card cuts its outline around it.

## Use it when / not when

- A group of related content: a usage meter, a deploy status, a settings group.
- A card whose main verb sits in a corner (add, open): `rubyCardAction`, which notches the card.
- For mixed tile sizes, set the spans in CSS Grid.
- A box with no header, footer or corner action (a custom tile, a tray): [surface-and-well](surface-and-well.md).
- A floating panel such as a menu or dialog is not a card. It sits on +1.

## Quick start

```ts
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
// imports: [RubyCardImports]
```

```html
<ruby-card>
  <div rubyCardHeader>Usage</div>
  <span>12,480 of 20,000 credits</span>
  <div rubyCardFooter>Resets in 9 days</div>
</ruby-card>
```

For a corner action, add `RubyButtonImports` to the component imports and expose the icon on the component.

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyPlus } from '@reazndev/ruby-ui/icons';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
// imports: [RubyCardImports, RubyButtonImports]

// Inside the component
readonly rubyPlus = rubyPlus;
```

```html
<ruby-card>
  <div rubyCardHeader>Credits</div>
  <span>12,480</span>
  <button rubyCardAction rubyIconButton round variant="secondary" [icon]="rubyPlus" aria-label="Add credits"></button>
</ruby-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-card, [rubyCard]` (RubyCard) | `layer: -1 \| 0 = -1`<br>`interactive: boolean = false`<br>`notch: 'top-left' \| 'top-right' \| 'bottom-right' \| 'bottom-left' = 'top-right'`<br>`notchTarget: HTMLElement \| null = null` |
| `[rubyCardAction]` (RubyCardAction) | – |
<!-- api:end -->

## Options

Use `rubyCardFooter` for the bottom row. It leaves room for an action in either bottom corner.

| Input | Values, default | Use it for |
|---|---|---|
| `layer` | `-1` (default), `0` | `-1` a recessed panel on the page; `0` flat on the ground, for a card that should not sink |
| `interactive` | `false` | The whole card is the target: hover tightens the outline and shadow without moving, press pushes in a little |
| `notch` | `top-right` (default), `top-left`, `bottom-right`, `bottom-left` | The corner the action sits in |
| `notchTarget` | `null` | An element outside the card to notch around, such as a hub shared by two cards |

CSS: `--card-pad`, `--card-gap` space the slots; `--card-action` is the header room kept for a top
corner action; `--notch-gap` and `--notch-shoulder` tune the cut. Each card reads its default
padding from `--card-pad-default` on `:root`, so
`provideRuby({ style: { cardPadding: '12px 14px 14px' } })` changes every card;
`--ruby-card-padding` still wins on one card.

## Patterns

```ts
import { RubySurface } from '@reazndev/ruby-ui/layout';
// imports: [RubySurface]
```

For a stat card, put a [sliding number](sliding-number.md) inside the card. Add [progress](progress.md) when the value has a goal.

```html
<!-- Clickable card: the whole card is the link -->
<a rubyCard interactive href="/projects/ruby-ui">
  <div rubyCardHeader>Ruby UI</div>
  <span>Angular components with G2 corners.</span>
</a>

<!-- Inset content inside a card uses a well, not another card -->
<ruby-card>
  <div rubyCardHeader>Usage</div>
  <div rubySurface="-1">…meter…</div>
</ruby-card>

<!-- Notch around a hub button that you place over the corner yourself -->
<span #hub style="display: inline-flex">
  <button rubyIconButton round [icon]="rubyPlus" aria-label="New"></button>
</span>
<ruby-card notch="bottom-right" [notchTarget]="hub">…</ruby-card>
```

## Design advice

- Cards sink to −1 by default. A card or well inside a card steps down to −2 on its own.
- For inset content, import [RubySurface](surface-and-well.md) and set `rubySurface="-1"`.
- Use a corner action only for the card's main verb. Other actions go in the footer.
- Keep the header to one line. A top corner action takes room from it.
- Use `interactive` only when the whole card is the target. With several targets inside, leave it off.

## Accessibility and motion

- A card is a `div` with no role. Make the target a real link or button: `<a rubyCard interactive>`
  keeps link semantics; `interactive` on a `div` gives hover and press but no role or key action.
- Icon-only corner actions need an `aria-label` (the icon button requires it).
- Keyboard focus draws the card's G2 ring on the surface.
- Hover brightens an `interactive` card. Pressing scales the card and its contents together.
  The text keeps its alignment on release.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-card-padding` | Padding around the slots | `--card-pad-default` (16px 18px 18px) |
| `--ruby-card-gap` | Space between header, body and footer | `--card-gap` (12px) |
| `--ruby-card-radius` | Corner radius; the G2 shape and the notch follow it | `--r-card` (20px) |

The notch card is the same component, so these variables cover it too. `--notch-gap` and `--notch-shoulder` still tune the cut. Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `layer` takes only -1 or 0; any other value becomes -1. For +1 use `[rubySurface]="1"` from
  [surface-and-well](surface-and-well.md).
- No notch without a target. The corner stays plain unless there is a `rubyCardAction` child or a
  `notchTarget`.
- `rubyCardAction` must be a direct child of `<ruby-card>`. A button nested in a `div` is not projected
  and does not notch the card.
- The header keeps `--card-action` (38px by default) of room on a top corner, so long header text
  stops early. Shorten it.
- The card fills its height and its footer sits at the bottom only when the card is taller than its
  content. Size the card from its grid or parent.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCardImports, RubySurface } from '@reazndev/ruby-ui/layout';
import { RubyIcon, rubyGitBranch } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyCardImports, RubyIcon, RubySurface],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rubyGitBranch = rubyGitBranch;
}
```

```html
<ruby-card class="demo">
  <div rubyCardHeader><ruby-icon [icon]="rubyGitBranch" /> Deploy</div>
  <span class="t">main → production</span>
  <span class="m">Build passed in 48s. 3 checks green.</span>
  <div rubyCardFooter>
    <span class="meta"><span>2h ago</span><span>a1f9c2e</span></span>
  </div>
</ruby-card>

<ruby-card
  class="demo"
  layer="0"
>
  <div rubyCardHeader>Usage <span class="push s">This month</span></div>
  <div
    rubySurface="-1"
    class="well"
  >
    <span class="big">12,480</span>
    <span class="s">of 20,000 credits</span>
  </div>
</ruby-card>
```
