---
name: Floating action button
group: Actions
classes: [RubyFab]
selectors: [button[rubyFab]]
showcase: /floating-action-button
summary: A floating primary button fixed to the bottom corner that folds to a round icon on scroll down, for the main action of a feed
layer: +1 ruby cap with the float shadow
related: [button, icon-button, dock]
---

# Floating action button

## Example structure

```text
div
  div
    div
      div
    button rubyFab
```

A ruby pill fixed to the bottom corner of the viewport. Scroll a feed down and its label folds away
into a round icon; scroll up and it unfolds.

## Use it when / not when

- The one main action of a scrolling feed or list on a small screen: Compose, New message, Add item.
- A main action that should always be visible at the top of a page: [button](button.md) in the header.
- Several primary actions: a [split-button](split-button.md) or a menu in the header. Not several FABs.
- Switching between sections: [tabs](tabs.md).

## Quick start

```ts
import { RubyFab } from '@reazndev/ruby-ui/actions';
import { rubyPencil } from '@reazndev/ruby-ui/icons';
// imports: [RubyFab]
// in the class: protected readonly pencil = rubyPencil;
```

```html
<div class="feed" #feed>...</div>
<button rubyFab [icon]="pencil" [scrollTarget]="feed">Compose</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[rubyFab]` | `icon: RubyIconData = required`<br>`scrollTarget: HTMLElement \| null = null`<br>`[(tucked)]: boolean = false`<br>from primitive: disabled |
<!-- api:end -->

## Options

| Input | Effect |
|---|---|
| `scrollTarget` | The element that scrolls. The window when `null` |
| `[(tucked)]` | Folded state. Scrolling drives it; set it yourself to fold or unfold from state |
| Text content | The label. With no text, the button is a circle and needs an `aria-label` |
| `disabled` | From ng-primitives |

- The button folds after 6px of downward scrolling and expands on return to the top.
  Use `trackScrollDirection(target, (down, y) => …)` for a header that follows the same threshold. Pass a window or scrollable element and call the returned function to stop listening.
- At scroll position 0 it never folds.

## Patterns

```ts
import { rubyPlus } from '@reazndev/ruby-ui/icons';

// In the component
protected readonly plus = rubyPlus;
```

```html
<!-- Feed as the scroll target -->
<div class="feed" #feed>...</div>
<button rubyFab [icon]="pencil" [scrollTarget]="feed">Compose</button>

<!-- Icon only: always a circle -->
<button rubyFab [icon]="plus" aria-label="New"></button>

<!-- Fold from your own state -->
<button rubyFab [icon]="pencil" [(tucked)]="tucked">Compose</button>
```

## Design advice

- One FAB per screen, and it is that screen's main action.
- Keep the label a short verb: "Compose", "New".
- Use icon only for universal glyphs (plus, pencil). Otherwise keep the label.
- Keep the bottom of the scroll area clear of content the user must tap, so the button does not
  cover it.
- On desktop pages where a header button fits, use the header button instead.

## Accessibility and motion

- The icon and label press in together. The larger icon keeps its size as the label folds away.
- Give it an `aria-label` when it has no text.
- Folding only hides the label visually. The text stays in the accessible name.
- The label sits level with the center of the icon. It folds away on scroll down and returns on scroll up.
- The face, icon and label scale together on hover and press. The highlight expands on hover.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-floating-action-button-inset-bottom` | Gap below the button | 20px plus the bottom safe area |
| `--ruby-floating-action-button-inset-inline` | Gap at the inline end | 20px plus the safe area on that side |
| `--ruby-floating-action-button-height` | Height, and the width when tucked or icon only | 52px |
| `--ruby-floating-action-button-padding` | Left and right padding | 18px |
| `--ruby-floating-action-button-font-size` | Label size | 15px |
| `--ruby-floating-action-button-icon-size` | Icon size | 22px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `icon` is required. There is no variant input; the button is always primary.
- The button sits at the bottom right in left-to-right layouts and the bottom left in RTL.
  To clear a bottom bar, add a class such as `.compose { bottom: calc(96px + env(safe-area-inset-bottom)); }`.
- `scrollTarget` must be the element that scrolls. If the feed is inside a container and you leave
  it `null`, the fold never reacts.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyFab } from '@reazndev/ruby-ui/actions';
import { rubyPencil } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyFab],
  templateUrl: './example.html',
})
export class Example {
  protected readonly pencil = rubyPencil;
  protected readonly posts = Array.from({ length: 14 }, (_, i) => i);
}
```

```html
<div class="col">
  <div class="phone">
    <div
      class="feed"
      #feed
    >
      @for (p of posts; track p) {
        <div class="post"></div>
      }
    </div>
    <button
      rubyFab
      [icon]="pencil"
      [scrollTarget]="feed"
      >Compose</button
    >
  </div>
</div>
```
