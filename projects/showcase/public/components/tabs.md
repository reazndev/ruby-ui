---
name: Tabs (joined, pill)
group: Navigation
classes: [RubyTabs, RubyTabList, RubyTab, RubyTabPanel]
selectors: [ruby-tabs, ruby-tab-list, [rubyTab], [rubyTabPanel]]
showcase: /tabs
summary: Panels of content on one page, switched by a row of tabs; reach for it when the views share a page and the user flips between them
layer: "−1 (pill tray and joined well panel), +1 (pill thumb), −1 (ghost thumb)"
related: [navigation-menu, segmented-control, sidebar, toggle-group]
---

# Tabs (joined, pill)

## Example structure

```text
ruby-tabs
  ruby-tab-list
    button rubyTab
    button rubyTab
    button rubyTab
  div rubyTabPanel
  div rubyTabPanel
  div rubyTabPanel
```

A row of tabs on ng-primitives tabs that switches between panels on the same page, in three looks:
one joined to its panel, two light.

## Use it when / not when

- Switching between views of one thing on the same page: Usage, Readme, Changes.
- Going to another route or page: [navigation-menu](navigation-menu.md) or [sidebar](sidebar.md).
- Picking a mode that changes a setting, with no panels behind it: [segmented-control](segmented-control.md).
- The joined `well` look is for the main view of an object. Use `pill` or `ghost` for secondary switching.

## Quick start

```ts
import { RubyTabsImports } from '@reazndev/ruby-ui/navigation';
// imports: [RubyTabsImports]

tab = 'usage';
```

```html
<ruby-tabs [(value)]="tab">
  <ruby-tab-list aria-label="Project">
    <button rubyTab value="usage">Usage</button>
    <button rubyTab value="readme">Readme</button>
    <button rubyTab value="diff">Changes</button>
  </ruby-tab-list>
  <div rubyTabPanel value="usage">…</div>
  <div rubyTabPanel value="readme">…</div>
  <div rubyTabPanel value="diff">…</div>
</ruby-tabs>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-tabs` (RubyTabs) | `variant: 'well' \| 'pill' \| 'ghost' = 'well'`<br>`fill: boolean = false`<br>from primitive: value, activateOnFocus, orientation, wrap<br>`(valueChange): string \| undefined` |
| `ruby-tab-list` (RubyTabList) | – |
| `[rubyTab]` (RubyTab) | from primitive: value, disabled |
| `[rubyTabPanel]` (RubyTabPanel) | from primitive: value |
<!-- api:end -->

## Options

| `variant` | Looks like | Use it for |
|---|---|---|
| `well` (default) | Joined: the panel is a −1 well and the active tab melts into it with two concave corners | The main view of an object, on a page |
| `pill` | Light: a −1 tray with a quiet thumb that slides between tabs, panel on the ground below | Sections of a page, settings-style views |
| `ghost` | Light: no tray, a −1 thumb under the active tab, a hover pill that follows the pointer | Secondary tabs in dense areas |

- `fill`: the frame and the active panel take the height the parent gives. Use it in a fixed-height
  flex container.
- `activateOnFocus` (ng-primitives): on, focus selects the tab as arrow keys move. Off, arrow keys
  only move focus and Enter, Space or a click selects.
- `disabled` on a `rubyTab`: the tab stays visible and cannot be selected.

## Patterns

Set `orientation="vertical"` to put the list beside the panel and move between tabs with Up and Down.
Set `[wrap]="false"` to stop arrow navigation at either end.

```ts
import { RubyIcon, rubyGitBranch } from '@reazndev/ruby-ui/icons';
// imports: [RubyTabsImports, RubyIcon]
// in the class
protected readonly rubyGitBranch = rubyGitBranch;
protected readonly files = ['Draft', 'Review'];
protected file = this.files[0];
```

```html
<!-- Long list of tabs: the row scrolls and keeps the active tab in view -->
<ruby-tabs variant="pill" [(value)]="file">
  <ruby-tab-list aria-label="Workspace files">
    @for (f of files; track f) {
      <button rubyTab [value]="f">{{ f }}</button>
    }
  </ruby-tab-list>
  @for (f of files; track f) {
    <div rubyTabPanel [value]="f">…</div>
  }
</ruby-tabs>

<!-- Icons in a tab: the icon goes first, plain text after -->
<button rubyTab value="diff"><ruby-icon [icon]="rubyGitBranch" />Diff</button>

<!-- Fill the height the parent gives (parent: fixed height, display flex) -->
<ruby-tabs variant="well" fill [(value)]="tab">…</ruby-tabs>
```

## Design advice

- One look per tab set. Use the joined look for the main view, `pill` or `ghost` for switching
  inside a section.
- Panels go inside `ruby-tabs`. The joined frame is the surface, so don't wrap a joined panel in
  another card.
- Keep labels to a word or two. File names are fine.
- Give the tab list a clear name of what the tabs switch (Project, Workspace files), not "Tabs".
- Don't stack two tab rows on one screen; use one row and a segmented control for the second choice.

## Accessibility and motion

- Panel height keeps fractional pixels so content below the tabs stays put at the end of a swap.
- Roles, arrow keys, Home and End, and the tab to panel links come from ng-primitives tabs. Nothing
  to add.
- Give `ruby-tab-list` an `aria-label`. The showcase sets one on every list.
- The thumb slides to the active tab. Panel content swaps in the direction of travel with a
  motion blur. The frame resizes with the content unless `fill` is set. Switching again midway
  starts at the current height.
- The row scrolls to show the active tab in either text direction, with up to 24px of space at the edge. The row scrolls
  smoothly, or instantly at Instant speed.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-tabs-height` | Tab height, in every variant | `--h-md` (34px); `--h-md` minus 6px (pill); `--h-lg` below 640px (pill subtracts twice the tray padding). Coarse pointers get a larger hit area |
| `--ruby-tabs-padding` | Left and right padding of each tab | 14px |
| `--ruby-tabs-radius` | Frame corner radius in the `well` variant | `--r-card` capped at 18px |
| `--ruby-tabs-font-size` | Label size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Switching panels keeps native radio selections. The outgoing animation omits embedded media.

- `ruby-tab-list` must be a direct child of `ruby-tabs`; the frame projects only that element. Panels
  can sit anywhere inside `ruby-tabs`.
- A `rubyTab` value must match a `rubyTabPanel` value. A panel without a tab is never shown.
- A panel that holds a toolbar or another roving group keeps its own tab stop. The panel resets
  the focus group on purpose; don't work around it.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyTabsImports } from '@reazndev/ruby-ui/navigation';

@Component({
  selector: 'app-example',
  imports: [RubyTabsImports],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<ruby-tabs
  value="overview"
  aria-label="Project"
>
  <ruby-tab-list aria-label="Project views">
    <button
      rubyTab
      value="overview"
      >Overview</button
    >
    <button
      rubyTab
      value="activity"
      >Activity</button
    >
    <button
      rubyTab
      value="settings"
      >Settings</button
    >
  </ruby-tab-list>
  <div
    rubyTabPanel
    value="overview"
    >Three projects are live.</div
  >
  <div
    rubyTabPanel
    value="activity"
    >The last build passed 12 minutes ago.</div
  >
  <div
    rubyTabPanel
    value="settings"
    >Only owners can change project settings.</div
  >
</ruby-tabs>
```
