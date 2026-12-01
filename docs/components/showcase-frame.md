---
name: Showcase frame
group: Media
classes: [RuShowcaseFrame]
selectors: [ru-showcase-frame]
showcase: /media-showcase-frame
summary: A stage that shows a live component with its source a tab or a button away; use it for docs pages and examples
layer: +1 (the stage in the drawer and split looks; the tabs melt into the stage)
related: [code-block, tabs, button, card-and-notch-card]
---

# Showcase frame

A stage that shows a live example, with its markup one tab or one button away.

## Use it when / not when

- Docs and examples where the live preview and its code belong together.
- Code only, with no live preview: [code-block](code-block.md).
- A live component with no source to copy: put it in a [card](card-and-notch-card.md).
- Switching between sections of a page: [tabs](tabs.md).

## Quick start

```ts
import { RuButton, RuShowcaseFrame } from '@reazndev/ruby-ui';
// imports: [RuShowcaseFrame, RuButton]
protected readonly source = `<button ruButton variant="primary">New issue</button>
<button ruButton>Cancel</button>`;
```

```html
<ru-showcase-frame [code]="source" lang="html" filename="toolbar.html">
  <button ruButton variant="primary">New issue</button>
  <button ruButton>Cancel</button>
</ru-showcase-frame>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-showcase-frame` | `look: 'tabs' \| 'drawer' \| 'split' = 'tabs'`<br>`code: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'html'`<br>`filename: string = –` |
<!-- api:end -->

## Options

| Look | Looks like | Use it for |
|---|---|---|
| `tabs` (default) | Preview and Code tabs; the active tab melts into the stage | Docs pages where the code is read as much as the preview |
| `drawer` | A Code button in a notch at the stage's bottom-right; the code opens below | Examples where the code is secondary |
| `split` | Preview and code side by side, stacked on narrow screens | Short snippets on a wide screen |

## Patterns

```html
<!-- Split: a switch and its markup -->
<ru-showcase-frame look="split" [code]="switchSource" filename="settings.html">
  <ru-switch [(checked)]="on">Sync</ru-switch>
</ru-showcase-frame>

<!-- Drawer: a longer TypeScript example -->
<ru-showcase-frame look="drawer" lang="ts" [code]="tsSource">
  <button ruButton variant="primary">Save</button>
</ru-showcase-frame>
```

`switchSource` and `tsSource` are plain strings holding the markup or code shown in the Code view; `on` is a `signal(true)`.

## Design advice

- Keep one component or one small group per frame. A long example belongs in the drawer.
- Keep `code` identical to the markup in the preview. It is a plain string and is not generated from the content, so change both together.
- Use `split` for snippets that fit beside the preview, `tabs` for docs that carry the code.
- Do not nest frames.

## Accessibility and motion

- Tabs are ng-primitives tabs: arrow keys move between Preview and Code.
- The drawer's Code button sets `aria-expanded` and toggles the code.
- The preview is live, so its own keyboard behaviour works as normal.
- Motion: the drawer height animates open and shut. Everything follows the global speed; at Instant it all switches at once.

## Gotchas

- `code` is required, and it is shown verbatim; an empty string gives an empty code block.
- `lang` defaults to `html`. Set it for TypeScript, SCSS, JSON or bash examples.
- `filename` is only a label on the code block; it does not load anything.
