---
name: Navigation menu
group: Navigation
classes: [RubyNavMenu, RubyNavItem, RubyNavContent, RubyNavLink, RubyNavScope]
selectors: [ruby-nav-menu, ruby-nav-item, ng-template[rubyNavContent], [rubyNavLink], [rubyNavScope]]
showcase: /navigation-menu
summary: Top bar whose triggers open one shared dropdown panel; reach for it on a site header with grouped links
layer: +1 (the shared panel)
related: [sidebar, breadcrumbs, tabs, menu]
---

# Navigation menu

## Example structure

```text
div
  ruby-nav-menu
    ruby-nav-item
      div
        a rubyNavLink
          span
            ruby-icon
          span
            b
            small
    ruby-nav-item
      div
        a rubyNavLink
          ruby-icon
    ruby-nav-item
      div
        a rubyNavLink
          ruby-icon
        a rubyNavLink
          ruby-icon
    ruby-nav-item
```

A top navigation bar whose triggers open one shared panel below it. Moving from one trigger to
another slides and resizes that panel instead of closing and reopening it.

## Use it when / not when

- A site or app header with grouped links that need a panel of short descriptions (Products, Docs).
- Plain top links with no panel: an `ruby-nav-item` with only `href` (Pricing) works too.
- Many destinations that stay on screen all the time: [sidebar](sidebar.md).
- A menu of commands opened from a button: [menu](menu.md).
- Switching views of one page: [tabs](tabs.md).
- Showing where the user is in a hierarchy: [breadcrumbs](breadcrumbs.md) alongside it.

## Quick start

```ts
import { RubyNavMenuImports } from '@reazndev/ruby-ui/navigation';
// imports: [RubyNavMenuImports]
```

```html
<ruby-nav-menu aria-label="Main">
  <ruby-nav-item label="Products">
    <ng-template rubyNavContent>
      <a rubyNavLink href="/sites">Sites</a>
      <a rubyNavLink href="/functions">Functions</a>
    </ng-template>
  </ruby-nav-item>
  <ruby-nav-item label="Pricing" href="/pricing" />
</ruby-nav-menu>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-nav-menu` (RubyNavMenu) | `variant: 'slide' \| 'morph' = 'slide'`<br>from primitive: value, showDelay, hideDelay<br>`(valueChange): string \| null` |
| `ruby-nav-item` (RubyNavItem) | `label: string = required`<br>`value: string = –`<br>`href: string = –`<br>`current: boolean = false`<br>`disabled: boolean = false` |
| `ng-template[rubyNavContent]` (RubyNavContent) | – |
| `[rubyNavLink]` (RubyNavLink) | from primitive: current |
| `[rubyNavScope]` as rubyNavScope (RubyNavScope) | `rubyNavScope: RubyNavItem \| null = required` |
<!-- api:end -->

## Options

| `variant` | Looks like | Use it for |
|---|---|---|
| `slide` (default) | One floating +1 panel under the bar; it slides and resizes between triggers | Most bars |
| `morph` | The panel grows out of the open trigger, joined to it by concave corners; the join travels with the panel | When the trigger that opened the panel should read as its source |

- `value` / `valueChange` opens an item from code. The value matches an item's `value`, or its
  `label` when no `value` is set.
- `ruby-nav-item` `current`: marks the link of the page you are on.
- `ruby-nav-item` `disabled`: the trigger is shown and cannot open.

## Patterns

```html
<!-- Mark the current page; no panel, so it is a link -->
<ruby-nav-item label="Docs" href="/docs" current />

<!-- Open from code, e.g. from a control or a route -->
<ruby-nav-menu aria-label="Main" [value]="open()" (valueChange)="open.set($event)">…</ruby-nav-menu>

<!-- Grouped links in two columns, with short descriptions -->
<ruby-nav-item label="Products">
  <ng-template rubyNavContent>
    <div class="grid">
      <a rubyNavLink href="/sites"><b>Sites</b><small>Deploy on push</small></a>
      <a rubyNavLink href="/functions"><b>Functions</b><small>Run at the edge</small></a>
    </div>
  </ng-template>
</ruby-nav-item>
```

## Design advice

- Keep the top level short: four or five triggers, plus at most one plain link.
- Every link inside a panel is a `rubyNavLink`. Each panel should hold a few links, with a title and
  one line of text when they need explaining.
- Use `slide` by default. Pick `morph` only where the trigger itself should read as the source.
- Use `disabled` for a place the user cannot reach yet, and say why in the panel or a tooltip.

## Accessibility and motion

- The incoming links stay on the same layer when the slide ends.
- The menubar, triggers and arrow-key movement come from ng-primitives' navigation menu. Between
  links in a panel, arrow keys move focus.
- Give the host an `aria-label` (Main). The component passes it to the menubar inside the
  navigation landmark.
- Escape and a click outside close the open panel; Escape returns focus to its trigger. Don't add
  your own handlers for this.
- `showDelay` and `hideDelay` control the time in milliseconds before a panel opens or closes. The defaults are 90 and 220.
- The panel grows out of the trigger that opened it. Content swapped between triggers slides in the
  direction of travel. Coming back to a trigger while its panel is still fading out turns the fade
  around instead of growing the panel again.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-navigation-menu-height` | Trigger height | `--h-md` (34px); `--h-lg` (40px) on phones |
| `--ruby-navigation-menu-radius` | Panel corner radius; links inside stay concentric | `--r-card` (20px) |
| `--ruby-navigation-menu-font-size` | Trigger and link label size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- An `ruby-nav-item` with `rubyNavContent` is a button trigger. Its `href` is ignored. Without content it
  is a link to `href`.
- A link inside a panel without `rubyNavLink` is not in the arrow-key order.
- The panel is one shared element positioned under the open trigger; it is not an ng-primitives
  overlay, so don't add a second positioning layer around it.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyNavMenuImports, type RubyNavMenuVariant } from '@reazndev/ruby-ui/navigation';
import {
  RubyIcon,
  rubyBox,
  rubyCode,
  rubyFileText,
  rubyGlobe,
  rubyLayers,
  rubyMessageCircle,
  rubySparkles,
  rubyUsers,
  rubyZap,
} from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyNavMenuImports, RubyIcon],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rubyUsers = rubyUsers;
  protected readonly rubyGlobe = rubyGlobe;
  protected readonly versions: Array<{ name: string; label: string; variant: RubyNavMenuVariant }> =
    [
      { name: 'slide', label: 'Sliding panel (default)', variant: 'slide' },
      { name: 'morph', label: 'Morphing join', variant: 'morph' },
    ];
  protected readonly products = [
    { icon: rubyBox, title: 'Sites', text: 'Deploy on push' },
    { icon: rubyZap, title: 'Functions', text: 'Run at the edge' },
    { icon: rubySparkles, title: 'Agents', text: 'Ship with AI' },
    { icon: rubyLayers, title: 'Storage', text: 'Blobs and KV' },
  ];
  protected readonly docs = [
    { icon: rubyFileText, title: 'Guides' },
    { icon: rubyCode, title: 'API reference' },
    { icon: rubyMessageCircle, title: 'Community' },
  ];
}
```

```html
@for (v of versions; track v.name) {

    <div class="bar">
      <ruby-nav-menu
        [variant]="v.variant"
        aria-label="Main"
      >
        <ruby-nav-item label="Products">
          <ng-template rubyNavContent>
            <div class="grid">
              @for (p of products; track p.title) {
                <a
                  rubyNavLink
                  href="#"
                  (click)="$event.preventDefault()"
                >
                  <span class="badge"><ruby-icon [icon]="p.icon" /></span>
                  <span class="text"
                    ><b>{{ p.title }}</b
                    ><small>{{ p.text }}</small></span
                  >
                </a>
              }
            </div>
          </ng-template>
        </ruby-nav-item>
        <ruby-nav-item label="Docs">
          <ng-template rubyNavContent>
            <div class="col">
              @for (d of docs; track d.title) {
                <a
                  rubyNavLink
                  href="#"
                  (click)="$event.preventDefault()"
                  ><ruby-icon [icon]="d.icon" />{{ d.title }}</a
                >
              }
            </div>
          </ng-template>
        </ruby-nav-item>
        <ruby-nav-item label="Company">
          <ng-template rubyNavContent>
            <div class="col">
              <a
                rubyNavLink
                href="#"
                (click)="$event.preventDefault()"
                ><ruby-icon [icon]="rubyUsers" />About</a
              >
              <a
                rubyNavLink
                href="#"
                (click)="$event.preventDefault()"
                ><ruby-icon [icon]="rubyGlobe" />Careers</a
              >
            </div>
          </ng-template>
        </ruby-nav-item>
        <ruby-nav-item
          label="Pricing"
          href="#"
        />
      </ruby-nav-menu>
    </div>

}
```
