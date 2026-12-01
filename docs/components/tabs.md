---
name: Tabs (joined, pill)
group: Navigation
classes: [RuTabs, RuTabList, RuTab, RuTabPanel]
selectors: [ru-tabs, ru-tab-list, [ruTab], [ruTabPanel]]
showcase: /nav-tabs
summary: Panels of content on one page, switched by a row of tabs; reach for it when the views share a page and the user flips between them
layer: "−2 (pill and well trays), +1 (raised joined panel), −1 (ghost thumb)"
related: [navigation-menu, segmented-control, mobile-tab-bar, sidebar, toggle-group]
---

# Tabs (joined, pill)

A row of tabs on ng-primitives tabs that switches between panels on the same page, in four looks:
two joined to their panel, two light.

## Use it when / not when

- Switching between views of one thing on the same page: Usage, Readme, Changes.
- Going to another route or page: [navigation-menu](navigation-menu.md) or [sidebar](sidebar.md).
- Picking a mode that changes a setting, with no panels behind it: [segmented-control](segmented-control.md).
- Top-level places on a phone: [mobile-tab-bar](mobile-tab-bar.md).
- The joined look is for the main view of an object. Use `pill` or `ghost` for secondary switching.

## Quick start

```ts
import { RU_TABS } from '@reazndev/ruby-ui';
// imports: [RU_TABS]

tab = 'usage';
```

```html
<ru-tabs [(value)]="tab">
  <ru-tab-list aria-label="Project">
    <button ruTab value="usage">Usage</button>
    <button ruTab value="readme">Readme</button>
    <button ruTab value="diff">Changes</button>
  </ru-tab-list>
  <div ruTabPanel value="usage">…</div>
  <div ruTabPanel value="readme">…</div>
  <div ruTabPanel value="diff">…</div>
</ru-tabs>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-tabs` (RuTabs) | `variant: 'raised' \| 'well' \| 'pill' \| 'ghost' = 'raised'`<br>`fill: boolean = false`<br>from primitive: value, activateOnFocus<br>outputs from primitive: (valueChange) |
| `ru-tab-list` (RuTabList) | – |
| `[ruTab]` (RuTab) | from primitive: value, disabled |
| `[ruTabPanel]` (RuTabPanel) | from primitive: value |
<!-- api:end -->

## Options

| `variant` | Looks like | Use it for |
|---|---|---|
| `raised` (default) | Joined: the active tab melts into a +1 panel with two concave corners | The main view of an object, on a page |
| `well` | Joined: the panel is a −2 well and the active tab is part of it | Code-like or dense content that should look recessed |
| `pill` | Light: a −2 tray with a raised thumb that slides between tabs, panel on the ground below | Sections of a page, settings-style views |
| `ghost` | Light: no tray, a −1 thumb under the active tab, a hover pill that follows the pointer | Secondary tabs in dense areas |

- `fill`: the frame and the active panel take the height the parent gives. Use it in a fixed-height
  flex container.
- `activateOnFocus` (ng-primitives): on, focus selects the tab as arrow keys move. Off, arrow keys
  only move focus and Enter, Space or a click selects.
- `disabled` on a `ruTab`: the tab stays visible and cannot be selected.

## Patterns

```html
<!-- Long list of tabs: the row scrolls and keeps the active tab in view -->
<ru-tabs variant="pill" [(value)]="file">
  <ru-tab-list aria-label="Workspace files">
    @for (f of files; track f) {
      <button ruTab [value]="f">{{ f }}</button>
    }
  </ru-tab-list>
  @for (f of files; track f) {
    <div ruTabPanel [value]="f">…</div>
  }
</ru-tabs>

<!-- Icons in a tab: the icon goes first, plain text after -->
<button ruTab value="diff"><ru-icon [icon]="ruGitBranch" />Diff</button>

<!-- Fill the height the parent gives (parent: fixed height, display flex) -->
<ru-tabs variant="well" fill [(value)]="tab">…</ru-tabs>
```

## Design advice

- One look per tab set. Use the joined looks for the main view, `pill` or `ghost` for switching
  inside a section.
- Panels go inside `ru-tabs`. The joined frame is the surface, so don't wrap a joined panel in
  another raised card.
- Keep labels to a word or two. File names are fine.
- Give the tab list a clear name of what the tabs switch (Project, Workspace files), not "Tabs".
- Don't stack two tab rows on one screen; use one row and a segmented control for the second choice.

## Accessibility and motion

- Roles, arrow keys, Home and End, and the tab to panel links come from ng-primitives tabs. Nothing
  to add.
- Give `ru-tab-list` an `aria-label`. The showcase sets one on every list.
- The thumb springs to the active tab. Panel content swaps in the direction of travel with a
  motion blur, and the panel height animates to the new content unless `fill` is set.
- In a scrolling row the active tab is brought into view with a 24px margin. The row scrolls
  smoothly, or instantly at Instant speed.

## Gotchas

- `ru-tab-list` must be a direct child of `ru-tabs`; the frame projects only that element. Panels
  can sit anywhere inside `ru-tabs`.
- A `ruTab` value must match a `ruTabPanel` value. A panel without a tab is never shown.
- A panel that holds a toolbar or another roving group keeps its own tab stop. The panel resets
  the focus group on purpose; don't work around it.
