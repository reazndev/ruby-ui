---
name: Sidebar
group: Navigation
classes: [RuSidebar, RuSidebarSection, RuSidebarItem, RuSidebarTrigger]
selectors: [ru-sidebar, ru-sidebar-section, a[ruSidebarItem], button[ruSidebarItem], [ruSidebarTrigger]]
showcase: /nav-sidebar
summary: App sidebar with sections and an active item, beside the main content; reach for it for the main navigation of an app shell
layer: "−1 (chrome), 0 (main panel), +1 (active item)"
related: [top-bar, navigation-menu, tabs, breadcrumbs, mobile-tab-bar]
---

# Sidebar

A collapsible app sidebar with sections, a sunken active item that slides between items, and a
drawer on phones, next to the main content.

## Use it when / not when

- The main navigation of an app with several destinations that stay visible (Inbox, Calendar, Projects).
- A marketing site or a short header menu: [navigation-menu](navigation-menu.md).
- Switching views inside one page: [tabs](tabs.md).
- A sticky header for the main content: [top-bar](top-bar.md) sits inside the main panel.
- Phones with only three to five top-level places: [mobile-tab-bar](mobile-tab-bar.md).

## Quick start

```ts
import { RU_SIDEBAR, RuIconButton, ruInbox, ruMenu } from '@reazndev/ruby-ui';
// imports: [RU_SIDEBAR, RuIconButton]

readonly ruInbox = ruInbox;
readonly ruMenu = ruMenu;
readonly collapsed = signal(false);
```

```html
<ru-sidebar [(collapsed)]="collapsed" label="Workspace">
  <span ruSidebarHeader>Acme</span>
  <ru-sidebar-section>
    <a ruSidebarItem href="/inbox" label="Inbox" [icon]="ruInbox" badge="4" active></a>
  </ru-sidebar-section>
  <div ruSidebarMain>
    <button ruIconButton ruSidebarTrigger [icon]="ruMenu" aria-label="Open navigation"></button>
    …
  </div>
</ru-sidebar>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-sidebar` (RuSidebar) | `[(collapsed)]: boolean = false`<br>`collapsible: boolean = true`<br>`label: string = 'Sidebar'`<br>`mobile: 'drawer' \| 'rail' = 'drawer'`<br>`[(open)]: boolean = false` |
| `ru-sidebar-section` (RuSidebarSection) | `label: string = –`<br>`[(open)]: boolean = true` |
| `a[ruSidebarItem], button[ruSidebarItem]` (RuSidebarItem) | `label: string = required`<br>`icon: RuIconData = –`<br>`badge: string \| number = –`<br>`active: boolean = false` |
| `[ruSidebarTrigger]` (RuSidebarTrigger) | – |
<!-- api:end -->

## Options

Phone behaviour, set with `mobile`, applies below 760px (the shell breakpoint).

| `mobile` | Looks like on a phone | Use it for |
|---|---|---|
| `drawer` (default) | The sidebar leaves the screen and opens from the left as a drawer, opened by `ruSidebarTrigger` | Most apps |
| `rail` | The sidebar stays as its icon rail | Tools where icons alone are enough to find the place |

- `collapsed` (two-way): on wide screens, folds the sidebar to its icon rail. A toggle button is
  built in.
- `collapsible` (default true): set it to false to drop the toggle when the items have no icons, so
  the rail would be empty.
- `label` (default `Sidebar`): names the navigation landmark, and the drawer dialog when it is open.
- `open` (two-way, default false): the drawer state on phones.
- `[ruSidebarTop]` slot: sits under the header and stays put while the nav scrolls. Use it for a
  filter or search field, or a compose button.
- `[ruSidebarFooter]` slot: pinned to the bottom of the sidebar, for secondary links and settings.
- `ru-sidebar-section` `label` sets a folding heading. Without a label the section has no heading and
  stays open. `open` (two-way, default true) folds it.

## Patterns

```html
<!-- Start collapsed to the rail on wide screens -->
<ru-sidebar [collapsed]="true" mobile="rail" label="Workspace rail">…</ru-sidebar>

<!-- A folding section with a badge on one item -->
<ru-sidebar-section label="Projects" [(open)]="projectsOpen">
  <a ruSidebarItem href="/p/portfolio" label="Portfolio" [icon]="ruStar" [active]="current() === 'portfolio'"></a>
</ru-sidebar-section>

<!-- A long list with a pinned filter and footer, and no rail -->
<ru-sidebar [collapsible]="false" label="Pages">
  <a ruSidebarHeader routerLink="/">Docs</a>
  <ru-field ruSidebarTop ruSearch>…</ru-field>
  <ru-sidebar-section label="Guides">…</ru-sidebar-section>
  <div ruSidebarFooter><a href="/changelog">Changelog</a></div>
  <div ruSidebarMain>…</div>
</ru-sidebar>

<!-- Phone header with the drawer trigger, placed in the main content -->
<div ruSidebarMain>
  <header>
    <button ruIconButton ruSidebarTrigger [icon]="ruMenu" aria-label="Open navigation"></button>
    <h1>Inbox</h1>
  </header>
</div>
```

## Design advice

- One active item at a time. Set `active` from the current route, not from a click handler alone.
- Two or three sections. Fold the secondary ones with `[(open)]` instead of adding a fourth.
- Badges carry a count only (a number or a short string such as "4" or "9+").
- Put the page's cards inside `ruSidebarMain`. The chrome behind the sidebar is −1 and the main
  panel is ground, so −1 cards sink one step again. Don't restyle those layers.
- Give every item the same icon style. The rail is icons only when collapsed.

## Accessibility and motion

- The navigation is `nav` with the `label`. Items are a roving focus group: arrow keys, Home and End
  move between them.
- When the drawer opens on a phone it becomes a modal dialog (`role="dialog"`, `aria-modal`, named by
  `label`) and focus stays inside it. Escape, a tap on the scrim, picking an item or swiping it
  towards the edge closes it, and focus returns to the trigger. A swipe closes the drawer past 30%
  of its width or on a quick flick; a shorter one lets it ease back.
- The collapse toggle announces its state (`aria-expanded`) and its label (Collapse or Expand).
- The nav scrolls on its own and fades its edges while more items hide there. The header, top and
  footer slots stay in place.
- Motion: the active thumb slides to the new item, the drawer slides in from the left with a
  horizontal motion blur and follows the finger while swiped, and sections fold with an animated
  height that turns around midway on a quick second click. Collapsing to the rail slides the toggle
  to the centre; expanding fades the labels in once the column is half open. Items push in a little
  when pressed. Long labels fade out at the edge instead of ending in "…". All durations follow the
  global speed.

## Gotchas

- Content that is not in `ruSidebarHeader`, `ruSidebarTop`, `ruSidebarFooter`, `ruSidebarMain` or
  the items is projected into the nav column. Keep fields and links out of the nav: its hover zone
  lights the nearest item. Wrap the main content in `ruSidebarMain` or it lands in the sidebar.
- `ruSidebarTrigger` hides itself unless the sidebar is a drawer, so it is safe to leave in place on
  wide screens. It must sit somewhere inside `ru-sidebar`.
- The nav only scrolls when the sidebar has a height to fill. In a page that scrolls the window,
  make the sidebar column sticky with a viewport height (the showcase shell does this).
- A sidebar nested in another one's main panel opens only its own drawer.
- The drawer only exists below 760px. With `mobile="rail"` the sidebar stays as the rail on phones.
- `label` is required on every `ruSidebarItem`, even when the sidebar is collapsed to its rail.
