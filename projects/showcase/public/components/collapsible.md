---
name: Collapsible
group: Disclosure and lists
classes: [RubyCollapsible, RubyCollapsibleTrigger, RubyCollapsibleContent, RubyCollapsibleLazy]
selectors: [[rubyCollapsible], ruby-collapsible, [rubyCollapsibleTrigger], ruby-collapsible-content, [rubyCollapsibleContent], ng-template[rubyCollapsibleLazy]]
showcase: /collapsible
summary: One trigger that shows and hides a block of content with animated height; for a single optional section like "Advanced"
layer: none (the trigger is an inline row with a hover fill)
related: [accordion, animate-height, reasoning-and-tool-call, settings]
---

# Collapsible

## Example structure

```text
div rubyCollapsible
  button rubyCollapsibleTrigger
    ruby-icon
  ruby-collapsible-content
    p
```

Shows and hides one block of content. Behavior and ARIA come from the ng-primitives collapsible,
and the height animates through `rubyAnimateHeight`.

## Use it when / not when

- Use it for one optional section: "Advanced", "Release notes", "Show details".
- Several sections in a stack, often one open at a time: [accordion](accordion.md).
- Content that changes size but never hides: [animate-height](animate-height.md).
- Floating content that should not push the page down: [popover](popover.md).
- A model's thinking or tool output: [reasoning-and-tool-call](reasoning-and-tool-call.md) (built on this).

## Quick start

```ts
import { RubyCollapsibleImports } from '@reazndev/ruby-ui/display';
import { RubyIcon, rubyChevronDown } from '@reazndev/ruby-ui/icons';
// imports: [RubyCollapsibleImports, RubyIcon]

// In the component
protected readonly rubyChevronDown = rubyChevronDown;
```

```html
<div rubyCollapsible>
  <button rubyCollapsibleTrigger>Advanced <ruby-icon class="ruby-chevron" [icon]="rubyChevronDown" /></button>
  <ruby-collapsible-content>Retries, timeouts and the region used for new deploys.</ruby-collapsible-content>
</div>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyCollapsible], ruby-collapsible` (RubyCollapsible) | from primitive: open, defaultOpen, disabled<br>`(openChange): boolean` |
| `[rubyCollapsibleTrigger]` (RubyCollapsibleTrigger) | – |
| `ruby-collapsible-content, [rubyCollapsibleContent]` (RubyCollapsibleContent) | – |
<!-- api:end -->

## Options

- `[(open)]`: two-way open state. Leave it unbound for an uncontrolled collapsible.
- `defaultOpen`: starts open without binding state.
- `disabled`: the trigger dims and stops toggling.
- `.ruby-chevron`: give an icon inside the trigger this class and it turns over with ease-out
  when open. It is a class, not an input.
- `<ng-template rubyCollapsibleLazy>` inside the content: builds that part on the first open and
  keeps it. Use it for heavy content in long lists of closed sections, such as an API reference.

## Patterns

```ts
import { RubyCodeBlock } from '@reazndev/ruby-ui/data';
// imports: [RubyCodeBlock]

readonly example = 'const total = items.length;';
```

```html
<!-- Controlled, with a disabled switch -->
<div rubyCollapsible [(open)]="open" [disabled]="locked()">
  <button rubyCollapsibleTrigger>Advanced <ruby-icon class="ruby-chevron" [icon]="rubyChevronDown" /></button>
  <ruby-collapsible-content>
    <p>Retries, timeouts and the region used for new deploys.</p>
  </ruby-collapsible-content>
</div>

<!-- Heavy content, built on the first open -->
<div rubyCollapsible>
  <button rubyCollapsibleTrigger>Example <ruby-icon class="ruby-chevron" [icon]="rubyChevronDown" /></button>
  <ruby-collapsible-content>
    <ng-template rubyCollapsibleLazy><ruby-code-block [code]="example" /></ng-template>
  </ruby-collapsible-content>
</div>

<!-- Starts open -->
<div rubyCollapsible defaultOpen>
  <button rubyCollapsibleTrigger>Release notes <ruby-icon class="ruby-chevron" [icon]="rubyChevronDown" /></button>
  <ruby-collapsible-content><p>…</p></ruby-collapsible-content>
</div>
```

## Design advice

- The trigger is a quiet inline row: its padding hangs into the margin, so the label lines up
  with the content below. Don't put it inside a button or give it a surface.
- Put a chevron at the end of the label so the trigger reads as something that opens.
- Label it with what is hidden ("Advanced settings"), not with an action ("Click to expand").
- Keep important or required fields out of it; hidden content gets skipped.
- For a stack of three or more, use [accordion](accordion.md) so spacing and dividers match.

## Accessibility and motion

- `aria-expanded`, `aria-controls`, keyboard (Enter and Space) and the closed state come from
  ng-primitives. Use a real `<button>` as the trigger.
- Closed content is hidden with `until-found`, so browser find-in-page can still open it. Lazy
  content (`rubyCollapsibleLazy`) is not in the page until the first open, so find-in-page cannot
  reach it before then.
- Motion: height animates with `rubyAnimateHeight`, the content fades and unblurs on open and
  blurs out on close, the chevron turns with ease-out. All of it follows the global speed and
  is instant at speed 0. An initially open or closed disclosure has no enter or exit marker to
  settle; the library only checks for finished animations when a state change sets one.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-collapsible-padding` | Left and right padding of the trigger; the label stays lined up with the content | 8px |
| `--ruby-collapsible-gap` | Space between label and chevron | 6px |
| `--ruby-collapsible-radius` | Trigger corner radius | `--r` (pill) |
| `--ruby-collapsible-font-size` | Trigger label size | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `ruby-collapsible-content` clips its overflow, so focus rings and shadows of children at its edge
  get cut. Leave a little padding inside.
- Trigger and content must sit inside the same `rubyCollapsible` element.
- The trigger's look sits at zero specificity (`:where`), so any class you add overrides it.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCollapsibleImports } from '@reazndev/ruby-ui/display';
import { RubyIcon, rubyChevronDown } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyCollapsibleImports, RubyIcon],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rubyChevronDown = rubyChevronDown;
}
```

```html
<div
  rubyCollapsible
  class="demo"
>
  <button rubyCollapsibleTrigger
    >Advanced
    <ruby-icon
      class="ruby-chevron"
      [icon]="rubyChevronDown"
  /></button>
  <ruby-collapsible-content>
    <p class="m body">Retries, timeouts and the region used for new deploys.</p>
  </ruby-collapsible-content>
</div>
```
