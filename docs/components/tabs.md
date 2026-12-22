---
name: Tabs (joined, pill)
group: Navigation
classes: [RubyTabs, RubyTabList, RubyTab, RubyTabPanel, RubyTabContent, RubyTabNav, RubyTabLink]
selectors: [ruby-tabs, ruby-tab-list, [rubyTab], [rubyTabPanel], ng-template[rubyTabContent], ruby-tab-nav, a[rubyTabLink]]
showcase: /tabs
summary: Panels of content on one page, switched by a row of tabs; reach for it when the views share a page and the user flips between them
layer: "−1 (pill tray and joined well panel), +1 (pill thumb), −1 (ghost thumb)"
related: [navigation-menu, segmented-control, sidebar, toggle-group]
---

# Tabs (joined, pill)

A row of tabs on ng-primitives tabs that switches between panels on the same page, in three looks:
one joined to its panel, two light.

## Use it when / not when

- Switching between views of one thing on the same page: Usage, Readme, Changes.
- Sub-pages of one object that each have a route (Settings: Profile, Billing): `ruby-tab-nav` with
  `rubyTabLink` links, see [Tabs that are routes](#tabs-that-are-routes).
- Going to another section of the app: [navigation-menu](navigation-menu.md) or [sidebar](sidebar.md).
- Picking a mode that changes a setting, with no panels behind it: [segmented-control](segmented-control.md).
- The joined `well` look is for the main view of an object. Use `pill` or `ghost` for secondary switching.

## Quick start

```ts
import { RubyTabsImports } from '@reazndev/ruby-ui/tabs';
// imports: [RubyTabsImports]

protected tab: string | undefined = 'usage';
```

```html
<ruby-tabs [(value)]="tab">
  <ruby-tab-list aria-label="Project">
    <button rubyTab value="usage">Usage</button>
    <button rubyTab value="readme">Readme</button>
    <button rubyTab value="diff">Changes</button>
  </ruby-tab-list>
  <div rubyTabPanel value="usage">Requests this month</div>
  <div rubyTabPanel value="readme">How to set up the project</div>
  <div rubyTabPanel value="diff">Files changed</div>
</ruby-tabs>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-tabs` (RubyTabs) | `variant: 'well' \| 'pill' \| 'ghost' = 'well'`<br>`fill: boolean = false`<br>from primitive: value, activateOnFocus, orientation, wrap<br>`(valueChange): string \| undefined` |
| `ruby-tab-list` (RubyTabList) | – |
| `[rubyTab]` (RubyTab) | from primitive: value, disabled |
| `[rubyTabPanel]` (RubyTabPanel) | `keepMounted: boolean = false`<br>from primitive: value |
| `ng-template[rubyTabContent]` (RubyTabContent) | – |
| `ruby-tab-nav` (RubyTabNav) | – |
| `a[rubyTabLink]` (RubyTabLink) | `active: boolean = false` |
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
- `keepMounted` on a `rubyTabPanel`: content in an `ng-template rubyTabContent` stays after it
  first shows, instead of being removed when another tab opens.
- `active` on a `rubyTabLink`: marks the link as the current page. Bind it from `routerLinkActive`.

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

### Content that loads when its tab opens

Wrap heavy panel content in `ng-template rubyTabContent`. The panel creates it when the tab opens
and removes it when another tab opens, so a chart or a request runs only while it shows. Add
`keepMounted` to keep it after the first visit, for scroll positions, form drafts or a video. The
template gets the panel value and an `active` signal, which stays readable while kept content is
hidden.

```html
<ruby-tabs [(value)]="tab">
  <ruby-tab-list aria-label="Project">
    <button rubyTab value="usage">Usage</button>
    <button rubyTab value="activity">Activity</button>
  </ruby-tab-list>
  <div rubyTabPanel value="usage">…</div>
  <div rubyTabPanel value="activity" keepMounted>
    <ng-template rubyTabContent let-active="active">
      <app-activity-feed [paused]="!active()" />
    </ng-template>
  </div>
</ruby-tabs>
```

### Tabs that are routes

Use `ruby-tab-nav` with `a rubyTabLink` links when each tab has its own URL. The row keeps the
look, the thumb and the hover of `ruby-tab-list`. The links stay links: the tabs component has no
router code, so you set `routerLink` and `active` yourself, and the `router-outlet` is the panel.

```ts
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
// imports: [RubyTabsImports, RouterLink, RouterLinkActive, RouterOutlet]
```

```html
<ruby-tabs variant="ghost">
  <ruby-tab-nav aria-label="Settings">
    <a rubyTabLink routerLink="profile" routerLinkActive #profile="routerLinkActive" [active]="profile.isActive">Profile</a>
    <a rubyTabLink routerLink="billing" routerLinkActive #billing="routerLinkActive" [active]="billing.isActive">Billing</a>
  </ruby-tab-nav>
  <router-outlet />
</ruby-tabs>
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
- `ruby-tab-nav` is a navigation landmark of plain links, not a tab list: Tab moves between links,
  Enter follows one, and the active link has `aria-current="page"`. Give it an `aria-label`.
- Content in `rubyTabContent` is created before the swap measures the new panel, so the panel
  height still animates to it.
- Give `ruby-tab-list` an `aria-label`.
- The thumb slides to the active tab. Panel content swaps in the direction of travel with a
  motion blur. The frame resizes with the content unless `fill` is set. Switching again midway
  starts at the current height.
- The row scrolls to show the active tab in either text direction, with up to 24px of space at the edge. The row scrolls
  smoothly, or instantly at [Instant](../terms.md#speed-and-instant) speed.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-tabs-height` | Tab height, in every variant | `--h-md` (34px); `--h-md` minus 6px (pill); `--h-lg` below 640px (pill subtracts twice the tray padding). Coarse pointers get a larger hit area |
| `--ruby-tabs-padding` | Left and right padding of each tab | 14px |
| `--ruby-tabs-radius` | Frame corner radius in the `well` variant | `--r-card` capped at 18px |
| `--ruby-tabs-font-size` | Label size | 13px |
| `--ruby-tabs-panel-padding` | Padding around the panel content | 0; `6px 10px 10px` in `well` |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Switching panels keeps native radio selections. The outgoing animation omits embedded media.

- `ruby-tab-list` must be a direct child of `ruby-tabs`; the frame projects only that element. Panels
  can sit anywhere inside `ruby-tabs`.
- A `rubyTab` value must match a `rubyTabPanel` value. A panel without a tab is never shown.
- Routed content in `ruby-tab-nav` tabs comes from the router outlet and does not swap with the
  slide and blur of panels. The thumb still slides to the active link.
- `rubyTabContent` must sit directly in a `rubyTabPanel`.
- A panel that holds a toolbar or another roving group keeps its own tab stop. The panel resets
  the focus group on purpose; don't work around it.
