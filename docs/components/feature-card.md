---
name: Feature card
group: Page blocks
classes: [RuFeatureCard]
selectors: [ru-feature-card]
showcase: /blk-bento
summary: A bento card that sells one feature with a live demo on a sunken stage and a short title and line; reach for it inside a feature bento on a landing page
layer: +1 card, -2 demo well
related: [bento-grid, block-frame, hero]
---

# Feature card

A bento card with a live demo on top (a switch, a number, a sample) and a title and one line of
copy below. Put it inside a `ru-bento` with `ruBentoItem`.

## Use it when / not when

- A feature grid on a landing page where each feature can show itself working.
- Not for a plain text feature list: use [block-frame](block-frame.md) with copy.
- Not for a project portfolio: [project-grid](project-grid.md).
- Not for a generic card in an app: [card-and-notch-card](card-and-notch-card.md).

## Quick start

```ts
import { RuFeatureCard, RuBento, RuBentoItem, RuSwitch } from '@reazndev/ruby-ui';
// imports: [RuFeatureCard, RuBento, RuBentoItem, RuSwitch]
```

```html
<ru-bento rowHeight="210px">
  <ru-feature-card ruBentoItem [cols]="2" [rows]="2" heading="Springs, not toggles" text="Thumbs land with a little give.">
    <ru-switch [(checked)]="on" />
  </ru-feature-card>
  <ru-feature-card ruBentoItem heading="Quiet loading" text="A spinner that waits calmly." />
</ru-bento>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-feature-card` | `heading: string = required`<br>`text: string = ''` |
<!-- api:end -->

The card's size in the grid comes from `ruBentoItem`: `[cols]` and `[rows]` (see
[bento-grid](bento-grid.md)).

## Options

- `heading`: the feature name, one to three words.
- `text`: one line of copy under the title; omitted when empty.
- Content: the demo, projected into the top stage. Any control or visual; keep it interactive
  and small.
- Size: `[cols]` and `[rows]` on `ruBentoItem`, 1 to 4 each (default 1).

## Patterns

```html
<!-- A wide card with a demo and a tall card with a visual -->
<ru-feature-card ruBentoItem [cols]="2" heading="Numbers that slide" text="Each digit rolls on its own.">
  <ru-sliding-number [value]="count()" />
</ru-feature-card>

<ru-feature-card ruBentoItem [rows]="2" heading="Quiet loading" text="A spinner that waits calmly.">
  <ru-spinner [size]="28" />
</ru-feature-card>
```

## Design advice

- Make every demo work on its own: no props, no data the page has to supply.
- Keep titles to one to three words and copy to one line.
- Vary the sizes across the bento so it reads as a grid, not a list of equal boxes.
- Keep the demo in the sunken well; do not add a second raised surface inside it.

## Accessibility and motion

- The title is an `h3`. The demo's own controls keep their labels (a switch needs its own label).
- Decorative demos (dot matrix, sliding numbers) should be labelled by what they show; the title
  carries the meaning when the demo is decorative.
- Motion is the demo's own motion (springs, number rolls). It scales with the global speed; at
  Instant the demo holds its resting state.

## Gotchas

- `heading` is required; `text` is optional.
- The demo is projected into the stage as is; size it inside the card.
