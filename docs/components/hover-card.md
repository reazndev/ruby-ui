---
name: Hover card
group: Overlays
classes: [RubyHoverCardTrigger, RubyHoverCard]
selectors: [[rubyHoverCardTrigger], ruby-hover-card]
showcase: /hover-card
summary: A +1 preview card that opens when the pointer rests on a link or avatar; reach for it to show a person or page summary without leaving the text
layer: +1
related: [popover, tooltip, avatar, link, avatar-group]
---

# Hover card

A +1 preview card that grows from a link or avatar after the pointer rests on it, with a bump
pointing at the trigger unless turned off.

## Use it when / not when

- A person behind a name or avatar: a name, a role, a line of meta.
- A preview of a linked page: a thumbnail, a title and a line, with `arrow` off.
- Content to read only: anything the reader must click, type into or pick goes in a
  [popover](popover.md).
- A short label for a control: [tooltip](tooltip.md).
- Information a touch user must have: touch has no hover, so put it on the page or the profile.

## Quick start

```ts
import { RubyHoverCardImports } from '@reazndev/ruby-ui/overlays';
// imports: [RubyHoverCardImports]
```

```html
<a href="/people/deniz" [rubyHoverCardTrigger]="profile">&#64;deniz</a>

<ng-template #profile>
  <ruby-hover-card>
    <p class="title">Deniz Wiker</p>
    <p class="muted">Design engineer</p>
  </ruby-hover-card>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyHoverCardTrigger]` (RubyHoverCardTrigger) | from primitive: rubyHoverCardTrigger, rubyHoverCardTriggerPlacement |
| `ruby-hover-card` (RubyHoverCard) | `arrow: boolean = true` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `arrow` on `ruby-hover-card` | boolean, default true | Keep the bump for a mention in running text. `[arrow]="false"` for a plain card |
| `rubyHoverCardTriggerPlacement` | `top`, `right`, `bottom`, `left` (the showcase shows all four) | The side the card opens on |

- Timing is fixed: the card opens after 500ms and closes after 200ms. The trigger has no input for it.

## Patterns

```html
<!-- Mention with the arrow -->
<p>Reviewed by <a href="/people/deniz" [rubyHoverCardTrigger]="profile">&#64;deniz</a> today.</p>

<!-- Avatar: an icon-free trigger needs a name for screen readers -->
<button class="avatar" [attr.aria-label]="'Deniz Wiker, bottom'" [rubyHoverCardTrigger]="profile" rubyHoverCardTriggerPlacement="bottom">DW</button>

<!-- Link preview, no arrow -->
<a href="/motion" [rubyHoverCardTrigger]="preview">Motion rules</a>
<ng-template #preview>
  <ruby-hover-card [arrow]="false">
    <p class="title">Motion rules</p>
    <p class="muted">Origin, direction, blur and one global speed.</p>
  </ruby-hover-card>
</ng-template>
```

## Design advice

- Keep it to a name, one line of role and one meta line. A card that needs scrolling is a page.
- Use the arrow when the card belongs to one word in a sentence. Drop it for a standalone preview.
- Use the same content on the profile or page the link goes to, so touch users lose nothing.
- Don't put a button or a form in it. Those belong in a [popover](popover.md).

## Accessibility and motion

- When the card moves between triggers, its size follows the new content down to fractional pixels.
- Opens on pointer rest and on keyboard focus.
- A link keeps its own name. An avatar with no text needs `aria-label`, as the showcase does.
- The card grows from its trigger. When the card changes sides, the arrow retracts into the
  old edge before it grows from the new one. On the same edge it slides to the next trigger.
  A plain preview skips its half of the arrow animation.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-hover-card-width` | Width of the card | 300px |
| `--ruby-hover-card-padding` | Padding inside the card | 16px |
| `--ruby-hover-card-radius` | Corner radius; the G2 shape follows it | `--r-float` (14px) |

Set them on the `ruby-hover-card` element or on `:root`. It opens in an overlay, so a container
around the trigger does not reach it. See [Restyling](../restyling.md).

## Gotchas

- Set `--ruby-hover-card-width` on `ruby-hover-card` to size the card. A plain `width` on the host
  changes where the card sits but leaves the visible surface at its own width.
- For two links on separate lines, open the first preview above and the second below. Check that
  both links stay reachable when the viewport forces a card to flip.
- The delays are 500ms to open and 200ms to close. The trigger has no input for them.
- Moving from one trigger to the next within 300ms of leaving the first one opens the next card at
  once. The card glides over and its content swaps, as in a list of people.
- Set `[rubyHoverCardTrigger]` on the element that is hovered, not on a wrapper around it.
