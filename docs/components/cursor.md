---
name: Cursor
group: Showpieces
classes: [RuCursor, RuCursorLayer, RuCursorTrail]
selectors: [[ruCursor], ru-cursor-layer, ru-cursor-trail]
showcase: /show2-cursor
summary: A custom pointer that snaps around controls and turns into a label or caret, plus a photo or icon trail that follows the pointer; for portfolios and showpiece pages, not product UI
layer: none
related: [motion-grid, preloaders, dock]
---

# Cursor

A region-scoped custom cursor (`[ruCursor]`) that snaps to controls, shows labels and carets, and a
trail (`ru-cursor-trail`) of photos or icon chips that drops behind the pointer.

## Use it when / not when

- A portfolio or showpiece page where the pointer itself is part of the look.
- Not in product UI: the native cursor is what users expect in forms, editors and tables.
- Not on touch screens: the directive turns itself off for touch and devices without hover.
- A decorative trail behind a hero with no cursor effect: use `ru-cursor-trail` alone.
- A hover preview of a link target: [hover-card](hover-card.md) is the readable choice.

## Quick start

```ts
import { RuCursor, RuCursorTrail } from '@reazndev/ruby-ui';
// imports: [RuCursor, RuCursorTrail]
```

```html
<section ruCursor>
  <a href="/work" data-cursor-label="View">Ruby Labs</a>
  <button ruButton variant="primary">Add</button>
</section>

<section class="hero" style="position: relative">
  <ru-cursor-trail [images]="covers" />
</section>
```

`[ruCursor]` renders nothing on the page itself. It creates one `ru-cursor-layer` and appends it to
`<body>`. Do not place `<ru-cursor-layer>` yourself.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruCursor]` (RuCursor) | – |
| `ru-cursor-layer` (RuCursorLayer) | – |
| `ru-cursor-trail` (RuCursorTrail) | `variant: 'photo' \| 'icon' = 'photo'`<br>`images: readonly string[] = []`<br>`icons: readonly RuIconData[] = []`<br>`max: number = 8` |
<!-- api:end -->

## Options

Cursor states inside a `[ruCursor]` region, chosen by what the pointer is over:

| State | Trigger | Look |
| --- | --- | --- |
| Dot | Anywhere else | Small solid dot |
| Highlight | Button, link, tab, switch, checkbox, radio, option, or `data-cursor` | Sunk pad that snaps around the control, with the pointer pulling it slightly |
| Label | Element with `data-cursor-label="..."` | Solid pill with that text |
| Caret | Text field or textarea | Thin caret that holds on the line |

Trail variants:

| `variant` | Items | Use it for |
| --- | --- | --- |
| `photo` (default) | G2-clipped photos, tilted toward the travel | Portfolio hero, cover art |
| `icon` | Raised round chips with icons (`icons` input) | Product or playful pages |

## Patterns

```html
<!-- Portfolio: the cursor reads the link and labels it -->
<section ruCursor>
  <a class="work" href="/ruby-labs" data-cursor-label="View">Ruby Labs</a>
</section>

<!-- Opt in a non-control element to the highlight state -->
<div class="card" data-cursor ruCursor>Card you can open</div>

<!-- Icon trail: the parent must be positioned -->
<div class="pad" style="position: relative">
  <ru-cursor-trail variant="icon" [icons]="icons" [max]="6" />
</div>
```

## Design advice

- Give every labelled target a short label (`View`, `Play`); the pill grows with the text.
- Keep the page's own hover states; the custom cursor adds to them and does not replace them.

## Accessibility and motion

- While the pointer is inside the region, the native cursor is hidden (`cursor: none`) and the
  custom one is drawn instead. Keep the region to the showpiece, not a whole form.
- The layer and the trail are `aria-hidden`. Keyboard focus is unchanged: focus rings come from
  the controls.
- It is mouse and pen only. Touch, devices without hover and Instant keep the native cursor.
- Motion: the dot tracks the pointer 1:1, with no lag; the highlight, label and caret ease into place; labels fade in after half a hover; trail items
  pop, hold and shrink over 2.4 morph durations. All scale with the global speed. At Instant
  the cursor never appears.

## Gotchas

- The region needs `ruCursor` on the element that contains the targets, not on each target.
- `ru-cursor-trail` needs a positioned parent (`position: relative`); its items are absolutely
  placed in it.
- `images` is a list of URLs for `photo`; without them the trail has empty tiles. `icons` is for
  `icon` only.
- The trail drops an item every 84px of travel (photo) or 52px (icon). It is decoration; it does
  not respond to clicks.
