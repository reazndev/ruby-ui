---
name: State view (empty, error, not found)
group: Page-level patterns
classes: [RubyStateView]
selectors: [ruby-state-view]
showcase: /pat-empty-state
summary: A one-line empty, error or not-found view with one optional action, for a panel or a whole page; reach for it when a view has nothing to show
layer: none
related: [empty-state-block, page-header, button, inline-alert]
---

# State view (empty, error, not found)

One line and one action for a view with nothing to show: empty, failed to load, or not found. With `code`, it becomes a whole-page 404.

## Use it when / not when

- An empty list or panel, a filter that matches nothing, a failed load, or a page that does not exist.
- A small empty block inside a card, with an icon: [empty-state-block](empty-state-block.md).
- Something that happened and needs a notice: [banner](banner.md) or [inline-alert](inline-alert.md).
- Content that is still loading: [skeleton](skeleton.md).

## Quick start

```ts
import { RubyButtonImports, RubyStateView, rubyArrowLeft, rubyPlus } from '@reazndev/ruby-ui';
// imports: [RubyStateView, RubyButtonImports]
```

```html
<ruby-state-view heading="No issues yet">
  <button rubyButton size="sm" [icon]="rubyPlus">New issue</button>
</ruby-state-view>

<ruby-state-view code="404" heading="This page doesn’t exist">
  <a rubyButton [icon]="rubyArrowLeft" routerLink="/">Go home</a>
</ruby-state-view>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-state-view` | `heading: string = required`<br>`code: string = ''`<br>`alert: boolean = false` |
<!-- api:end -->

## Options

| Input | Meaning |
|---|---|
| `heading` (required) | The one line: what is missing, or what went wrong |
| `code` | A status code shown large above the line, e.g. `404`. Makes the view a centred whole page |
| `alert` | Makes the line an alert for screen readers. Use it for errors only |
| projected action | Zero or one button or link. Sits beside the line, wrapping below it in narrow panels |

## Patterns

```html
<!-- Error with retry: the line is an alert; the button shows progress -->
<ruby-state-view alert heading="Couldn’t load issues">
  <button rubyButton size="sm" [icon]="rubyRefreshCw" [loading]="busy()" (click)="retry()">Retry</button>
</ruby-state-view>
```

```html
<!-- Filters that match nothing: say why, and offer the way out -->
<ruby-state-view heading="No issues match these filters">
  <button rubyButton size="sm" (click)="clearFilters()">Clear filters</button>
</ruby-state-view>
```

## Design advice

- Write one sentence in sentence case that says what is missing ("No issues yet") or what failed ("Couldn’t load issues").
- Offer at most one action: the one that fixes the state.
- Use `code` only for a whole page. Panels keep the line and action on one row.
- Use `alert` for errors only. Announcing an empty state interrupts for nothing.

## Accessibility and motion

- With `alert`, the line has `role="alert"` and is announced when it appears. Without it, it is ordinary text.
- The action is your own button, so keep its label a verb and its focus and press states come from the button.
- The component has no motion of its own. `loading` on the retry button shows a spinner without changing its width.

## Gotchas

- The line is a paragraph, not a heading. Put the page title above it in your own `h1` (or a [page-header](page-header.md)).
- `code` is a string: write `code="404"`, not `[code]="404"`.
- The action is optional. Leave it out and the view is the line alone, as in the "Nothing archived" case of the showcase.
