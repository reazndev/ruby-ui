---
name: Link
group: Actions
classes: [RubyLink]
selectors: [a[rubyLink]]
showcase: /link
summary: An inline text link with a faint underline that darkens on hover, for navigation inside running text
layer: none
related: [button, breadcrumbs, navigation-menu, sidebar]
---

# Link

## Example structure

```text
p
  a rubyLink
  a rubyLink
```

A text link on an `<a>`. Its 1.5px underline has rounded ends and leaves gaps around letters
that dip below the baseline, such as "p" and "g". The line darkens on hover.
`external` adds an arrow and opens a new tab safely.

## Use it when / not when

- Navigation inside a sentence: "Read the changelog before you update."
- A standalone navigation action that should look like a button: [button](button.md) with
  `<a rubyButton href>`.
- Navigation between sections of an app: [navigation-menu](navigation-menu.md) or
  [sidebar](sidebar.md).
- The path to the current page: [breadcrumbs](breadcrumbs.md).
- An action that does not navigate: [button](button.md). A link needs a URL.

## Quick start

```ts
import { RubyLink } from '@reazndev/ruby-ui/actions';
// imports: [RubyLink]
```

```html
<p>Read the <a rubyLink href="/changelog">changelog</a> before you update.</p>
<a rubyLink href="https://angular.dev" external>Angular docs</a>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `a[rubyLink]` | `target: string \| null = null`<br>`rel: string \| null = null`<br>`external: boolean = false` |
<!-- api:end -->

## Options

| Input | Effect |
|---|---|
| `external` (default `false`) | Adds `target="_blank"`, `rel="noopener noreferrer"` and a trailing arrow |

- No size or variant. The link takes the colour, font size and line height of its context.

## Patterns

```html
<!-- Inside a paragraph: the link keeps the sentence's size and line height -->
<p>Changes land in the <a rubyLink href="/changelog">changelog</a> first.</p>

<!-- External: the arrow sits outside the underline -->
<a rubyLink href="https://angular.dev" external>Angular docs</a>

<!-- Link text that says where it goes -->
<a rubyLink href="/pricing">See the pricing plans</a>
```

## Design advice

- Write link text that names the destination. Not "click here".
- Use links in running text. For a standalone action, use a button.
- Use `external` only for leaving the app. Internal links stay in the tab.
- Do not restyle the underline. It is the affordance.

## Accessibility and motion

- It is a real `<a>`: focus, Enter and open-in-new-tab come from the browser. It needs an `href`.
- `external` sets `rel="noopener noreferrer"`. Say in the link text where it goes if that matters.
- Motion: the underline and text colour ease on hover, on the hover timing. The arrow darkens with
  them.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-link-color` | Text color; the underline is a faint copy of it | `--fg` |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Without `href` the element is not a link and cannot take focus.
- The underline sits on the text only, so the external arrow is not underlined.
- Font size and line height come from the parent. Set them on the parent, not on the link.

- Without `external`, the link keeps the `target` and `rel` values you supply.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyLink } from '@reazndev/ruby-ui/actions';

@Component({
  selector: 'app-example',
  imports: [RubyLink],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<p>
  Read the
  <a
    rubyLink
    href="#"
    (click)="$event.preventDefault()"
    >changelog</a
  >
  before you update, or review the
  <a
    rubyLink
    href="#"
    (click)="$event.preventDefault()"
    >full migration notes for standalone components and signals</a
  >.
</p>
```
