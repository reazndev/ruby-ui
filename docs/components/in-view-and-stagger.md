---
name: In view and stagger
group: Effects
classes: [RuInView, RuStagger]
selectors: [[ruInView], [ruStagger]]
showcase: /fx-in-view
summary: Fades an element in while rising when it first scrolls into view, and staggers a list's items one after another, for sections, cards and feature lists
layer: none
related: [text-reveal, animate-height, layout-transition, pricing]
---
# In view and stagger

Plays a rise-and-fade entrance once, when an element first scrolls into view. A list's children can
enter one after another.

## Use it when / not when

- A section, card or block that enters a long page.
- A group of cards, feature items or pricing tiers that arrive together.
- Text: [text-reveal](text-reveal.md) reveals word by word.
- Content that must animate again on every visit: these run once.
- Items added after the first reveal: they do not animate in.

## Quick start

```ts
import { RuInView, RuStagger } from '@reazndev/ruby-ui';
// imports: [RuInView, RuStagger]
```

```html
<section ruInView>…</section>

<ul ruStagger [ruStaggerStep]="70">
  @for (item of items; track item.id) {
    <li class="fx-card" ruShape ruLayer="1">{{ item.name }}</li>
  }
</ul>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruInView]` (RuInView) | – |
| `[ruStagger]` (RuStagger) | `ruStaggerStep: number = 50`<br>`ruStaggerTarget: string = ''` |
<!-- api:end -->

## Options

| Input | Use it for |
|---|---|
| `ruInView` | Attribute only. One entrance for the host. |
| `ruStagger` | Attribute. The items are the host's element children. SVG shape layers are skipped. |
| `ruStaggerStep` | Milliseconds between items at the default speed. Default 50. The block and pricing use 70, the project grid 60. |
| `ruStaggerTarget` | A selector for the items when they sit deeper, for example `.card`. |

## Patterns

```html
<!-- Items nested in rows: name the items with a selector -->
<div ruStagger ruStaggerTarget=".card" [ruStaggerStep]="60">
  <div class="row">
    <article class="card">…</article>
    <article class="card">…</article>
  </div>
</div>

<!-- A section header, then its list -->
<header ruInView>
  <h2>Features</h2>
</header>
<ul ruStagger [ruStaggerStep]="50">…</ul>
```

## Design advice

- Use one stagger per group, not on every element.
- The whole run is capped: the last item starts within 360 ms at speed ×1, so long lists close the
  step up on their own. A small step still reads best.
- Use it for groups that arrive once. A list the user filters should not restart its entrances.

## Accessibility and motion

- Items start invisible until they scroll in. They stay in the accessibility tree and in the tab
  order, so keyboard focus can reach them before they show.
- The trigger is the host entering the viewport, ignoring its bottom 15%.
- Motion: each item rises 12 px and fades in with an ease-out. Delay is the step times its position, capped so the run fits 360 ms.
  It plays once.
- At Instant nothing is hidden.

## Gotchas

- Items are collected once, after the first render. Items added later do not animate.
- To replay the entrance, re-create the element. The showcase re-keys its block with `@for`.
- `ruStaggerTarget` takes a selector, not a template reference.
