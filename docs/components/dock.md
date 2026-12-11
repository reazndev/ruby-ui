---
name: Dock
group: Showpieces
classes: [RuDock]
selectors: [ru-dock]
showcase: /show-dock
summary: A row of app icons on a floating tray that magnify under the pointer and bounce when launched; for an app launcher or a showcase, not for primary navigation
layer: +1 (tray)
related: [floating-action-button, toolbar, tooltip]
---

# Dock

A toolbar of app icons on a +1 tray: the icons nearest the pointer swell, a single tooltip slides
between them, and a click bounces the icon.

## Use it when / not when

- A launcher strip for a demo, portfolio or showpiece page, where the swell is the point.
- Not for primary navigation: use [sidebar](sidebar.md) or [tabs](tabs.md); the dock hides labels
  until hover.
- Not for a row of actions in a page: [toolbar](toolbar.md) or [action-bar](action-bar.md).
- Not for a single floating action: [floating-action-button](floating-action-button.md).

## Quick start

```ts
import { RuDock, RuDockItem, ruHouse, ruMail, ruSettings } from '@reazndev/ruby-ui';
// imports: [RuDock]

apps: RuDockItem[] = [
  { id: 'home', label: 'Home', icon: ruHouse },
  { id: 'mail', label: 'Mail', icon: ruMail, running: true },
  { id: 'settings', label: 'Settings', icon: ruSettings },
];
```

```html
<ru-dock [items]="apps" aria-label="Apps" (activate)="launch($event)" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-dock` | `items: readonly RuDockItem[] = required`<br>`(activate): RuDockItem` |
<!-- api:end -->

## Options

- `RuDockItem`: `id` (track key), `label` (accessible name and tooltip), `icon` (icon data),
  `running` (optional; shows a small dot under the icon).
- `aria-label` on `ru-dock` names the toolbar.
- `(activate)` emits the item that was clicked or tapped.
- CSS: `--dock-max` (icon size at rest, 44px; the swell grows from it), `--dock-gap` (6px),
  `--dock-pad-x` (8px), `--dock-icon-r` (icon corner radius, 12px).

## Patterns

```html
<!-- Mark an app as running after launch; the list is replaced so the dot appears -->
<ru-dock [items]="apps()" aria-label="Apps" (activate)="launch($event)" />

<!-- Smaller icons and tighter spacing -->
<ru-dock [items]="apps" aria-label="Apps" style="--dock-max: 36px; --dock-gap: 4px" />
```

```ts
launch(item: RuDockItem) {
  this.apps.update((apps) => apps.map((a) => (a.id === item.id ? { ...a, running: true } : a)));
}
```

## Design advice

- Keep it to five to seven items. The swell needs room to grow; a long row shrinks each icon.
- Use icons that read at 44px and carry the meaning without the label; the label appears only in
  the tooltip.
- Mark only the apps that are actually open with `running`, so the dot means something.
- The tray is centred in its host. The host reserves room above the tray for the swell and tooltip.

## Accessibility and motion

- Items are toolbar items (ng-primitives toolbar): Tab moves into the dock and arrow keys move
  between icons. The focused icon swells too, so keyboard users see the same feedback.
- Each item is a button named by its `label`.
- Pointer swell is for mouse and pen only. On touch there is no swell; a tap bounces the icon.
- Motion: neighbours swell and the tray widens smoothly with the pointer; the tooltip slides between
  icons and changes text with a content swap. A click plays a launch hop (up, down, a smaller hop,
  settle). At Instant nothing swells or bounces.

## Gotchas

- `items` is required; replace the array (do not mutate it) to update `running`, or the dock may
  not redraw the dot.
- The tooltip is the only visible label. A dock of icons with no `label` gives screen readers
  nothing to read.
- Items are 44px at rest by default; the tray is sized in the host's width, so give the host a width.
