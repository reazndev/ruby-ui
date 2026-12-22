---
name: Dock
group: Showpieces
classes: [RubyDock, RubyDockItemTemplate]
selectors: [ruby-dock, ng-template[rubyDockItem]]
showcase: /dock
summary: A row of app icons on a floating tray that magnify under the pointer; for an app launcher or a showcase, not for primary navigation
layer: +1 (tray)
related: [floating-action-button, toolbar, tooltip]
---

# Dock

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

A toolbar of app icons on a [+1](../terms.md#layers) tray: the icons nearest the pointer grow and a single tooltip slides
between them.

## Use it when / not when

- A launcher strip for a demo, portfolio or showpiece page, where the swell is the point.
- Not for primary navigation: use [sidebar](sidebar.md) or [tabs](tabs.md); the dock hides labels
  until hover.
- Not for a row of actions in a page: [toolbar](toolbar.md).
- Not for a single floating action: [floating-action-button](floating-action-button.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { rubyHouse, rubyMail, rubySettings } from '@reazndev/ruby-ui/icons';
import { RubyDock } from '@reazndev/ruby-ui/dock';
import { RubyDockItem } from '@reazndev/ruby-ui/showpiece';
// imports: [RubyDock]

readonly apps = signal<RubyDockItem[]>([
  { id: 'home', label: 'Home', icon: rubyHouse },
  { id: 'mail', label: 'Mail', icon: rubyMail, running: true },
  { id: 'settings', label: 'Settings', icon: rubySettings },
]);

launch(item: RubyDockItem) {
  this.apps.update((apps) => apps.map((a) => (a.id === item.id ? Object.assign({}, a, { running: true }) : a)));
}
```

```html
<ruby-dock [items]="apps()" aria-label="Apps" (activate)="launch($event)" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-dock` (RubyDock) | `items: readonly RubyDockItem[] = required`<br>`(activate): RubyDockItem` |
| `ng-template[rubyDockItem]` (RubyDockItemTemplate) | – |
<!-- api:end -->

## Options

- `RubyDockItem`: `id` (track key), `label` (accessible name and tooltip), `icon` (icon data),
  `running` (optional; shows a small dot under the icon).
- `ng-template rubyDockItem` (`RubyDockItemTemplate`): your own content on every tile, in place of
  the icon, such as an app's logo. The context is the item. The tile keeps its button, its swell and
  its `label` as the accessible name and tooltip.
- `aria-label` on `ruby-dock` names the toolbar.
- `(activate)` emits the item that was clicked or tapped.

## Patterns

```html
<!-- Mark an app as running after launch; the list is replaced so the dot appears -->
<ruby-dock [items]="apps()" aria-label="Apps" (activate)="launch($event)" />

<!-- Smaller icons and tighter spacing -->
<ruby-dock [items]="apps()" aria-label="Apps" style="--ruby-dock-size: 36px; --ruby-dock-gap: 4px" />

<!-- App logos on the tiles; import RubyDockItemTemplate too -->
<ruby-dock [items]="apps()" aria-label="Apps">
  <ng-template rubyDockItem let-app><img class="app-logo" [src]="logos[app.id]" alt="" /></ng-template>
</ruby-dock>
```

## Design advice

- Keep it to five to seven items. The swell needs room to grow; a long row shrinks each icon.
- Use icons that read at 44px and carry the meaning without the label; the label appears only in
  the tooltip.
- Mark only the apps that are actually open with `running`, so the dot means something.
- Icons shrink to fit the host, and follow it when it resizes or when `items` changes.
- The tray is centred in its host. The host reserves room above the tray for the swell and tooltip.

## Accessibility and motion

- Arrow keys move the label to the focused item. Move the pointer to resume hover. Enter activates the focused item.
- Items are toolbar items (ng-primitives toolbar): Tab moves into the dock and arrow keys move
  between icons. The focused icon swells too, so keyboard users see the same feedback.
- Each item is a button named by its `label`.
- Pointer swell is for mouse and pen only. On touch the icons stay at their usual size.
- Icons grow with the pointer and keep their size when pressed. The tray widens to fit them.
  The tooltip slides between icons. At [Instant](../terms.md#speed-and-instant) the icons stay at their usual size.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-dock-size` | Icon size at rest; the swell grows from it | 44px |
| `--ruby-dock-gap` | Space between icons | 6px |
| `--ruby-dock-padding` | Left and right padding of the tray | 8px |
| `--ruby-dock-radius` | Corner radius of the tray; the G2 shape follows it | `--r-card` (20px) |
| `--ruby-dock-icon-radius` | Corner radius of each icon tile | `--r-card` minus the tray padding (12px), so the icons stay concentric with the tray |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `items` is required; replace the array (do not mutate it) to update `running`, or the dock may
  not redraw the dot.
- Tiles are square containers that grow with the swell. Size custom content in `cqw` or as a
  percentage, as the icon does at 46cqw, so it grows with its tile. Give images `alt=""`: the
  button already has the item's `label` as its name.
- The tooltip is the only visible label. A dock of icons with no `label` gives screen readers
  nothing to read.
- Items are 44px at rest by default; the tray is sized in the host's width, so give the host a width.
