---
name: Sidebar
group: Navigation
classes: [RubySidebar, RubySidebarSection, RubySidebarGroup, RubySidebarItem, RubySidebarItemAction, RubySidebarTrigger]
selectors: [ruby-sidebar, ruby-sidebar-section, ruby-sidebar-group, a[rubySidebarItem], button[rubySidebarItem], button[rubySidebarItemAction], [rubySidebarTrigger]]
showcase: /sidebar
summary: App sidebar with sections and an active item, beside the main content; reach for it for the main navigation of an app shell
layer: "−1 (chrome), 0 (main panel), −2 (active item)"
related: [navigation-menu, tabs, breadcrumbs]
---

# Sidebar

The main navigation of an app, beside its content. It has sections of links, one marker for the
current page that slides between items, a collapsed icon rail on wide screens and a drawer on
phones.

## Use it when / not when

- The main navigation of an app with several destinations that stay visible (Inbox, Calendar, Projects).
- A marketing site or a short header menu: [navigation-menu](navigation-menu.md).
- Switching views inside one page: [tabs](tabs.md).
- Put page actions in a `rubySidebarBar` header above the main panel's content.

## Quick start

A routed app shell. `routerLink` navigates, `routerLinkActive` tells each item whether it is the
current page, and the routed page renders in `router-outlet`. `active` is a plain input: the
sidebar does not read the router itself.

```ts
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { rubyInbox, rubyMenu, rubySettings } from '@reazndev/ruby-ui/icons';
import { RubySidebarImports } from '@reazndev/ruby-ui/sidebar';
// imports: [RouterLink, RouterLinkActive, RouterOutlet, RubySidebarImports, RubyButtonImports]

protected readonly rubyInbox = rubyInbox;
protected readonly rubyMenu = rubyMenu;
protected readonly rubySettings = rubySettings;
```

```html
<ruby-sidebar label="Workspace" persist="workspace.sidebar">
  <span rubySidebarHeader>Ruby Labs</span>
  <ruby-sidebar-section>
    <a rubySidebarItem routerLink="/inbox" routerLinkActive #inbox="routerLinkActive"
       [active]="inbox.isActive" label="Inbox" [icon]="rubyInbox" badge="4"></a>
    <a rubySidebarItem routerLink="/settings" routerLinkActive #settings="routerLinkActive"
       [active]="settings.isActive" label="Settings" [icon]="rubySettings"></a>
  </ruby-sidebar-section>
  <div rubySidebarMain>
    <button rubyIconButton rubySidebarTrigger [icon]="rubyMenu" aria-label="Open navigation"></button>
    <router-outlet />
  </div>
</ruby-sidebar>
```

```css
/* The sidebar fills its container, so give it a height */
ruby-sidebar { height: 100dvh; }
```

To scroll the panel correctly between pages, see
[Routing with a scrolling panel](#routing-with-a-scrolling-panel).

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-sidebar` (RubySidebar) | `[(collapsed)]: boolean = false`<br>`side: 'start' \| 'end' \| 'left' \| 'right' = 'start'`<br>`collapseMode: 'rail' \| 'offscreen' = 'rail'`<br>`persist: string = ''`<br>`shortcut: string = ''`<br>`collapsible: boolean = true`<br>`label: string = 'Sidebar'`<br>`query: string = ''`<br>`searchPredicate: RubySidebarSearchPredicate = –`<br>`mobile: 'drawer' \| 'rail' = 'drawer'`<br>`scroll: 'panel' \| 'page' = 'panel'`<br>`[(open)]: boolean = false` |
| `ruby-sidebar-section` (RubySidebarSection) | `label: string = –`<br>`[(open)]: boolean = true`<br>`persist: string = ''` |
| `ruby-sidebar-group` (RubySidebarGroup) | `[(open)]: boolean = true`<br>`persist: string = ''` |
| `a[rubySidebarItem], button[rubySidebarItem]` (RubySidebarItem) | `label: string = required`<br>`keywords: readonly string[] = []`<br>`icon: RubyIconData = –`<br>`badge: string \| number = –`<br>`active: boolean = false`<br>`disabled: boolean = false`<br>`unread: boolean = false`<br>`category: boolean = true`<br>from primitive: label |
| `button[rubySidebarItemAction]` (RubySidebarItemAction) | – |
| `[rubySidebarTrigger]` (RubySidebarTrigger) | – |
<!-- api:end -->

## Options

| Input | What it does |
|---|---|
| `side` | `start` (default: left in LTR, right in RTL), `end`, or `left` and `right` for a fixed edge. The phone drawer follows it |
| `label` | Names the navigation landmark, and the drawer dialog. Default `Sidebar` |
| `scroll` | `panel` (default): the main panel scrolls inside a frame that stays still. `page`: the window scrolls, for a frame inside a longer page. The phone drawer always scrolls the page |
| `mobile` | What happens below 760px: [`drawer`](#the-phone-drawer) (default) or [`rail`](#the-icon-rail-and-collapsing) |

| Slot | Where it goes |
|---|---|
| `rubySidebarHeader` | The top row, beside the collapse toggle. For a workspace name or logo. A hairline runs under the row |
| `rubySidebarTop` | Under the header, and stays put while the nav scrolls. For a filter field or a compose button |
| `rubySidebarFooter` | Pinned to the bottom, for secondary links and settings. Blocks stack in order; a hairline sits above the last one |
| `rubySidebarBar` | Page actions above the main panel's content. See [Page actions bar](#page-actions-bar) |
| `rubySidebarMain` | The page |

- `ruby-sidebar-section` `label` sets a folding heading. Without a label the section has no heading
  and stays open. `open` (two-way, default true) folds it. The heading's chevron shows on hover and
  focus, and always on touch screens.
- `ruby-sidebar-group` nests one level: see [Nested items](#nested-items).
- `persist` on a section or group is a local storage key that remembers whether it is open. Empty
  (the default) stores nothing.

| `rubySidebarItem` input | What it does |
|---|---|
| `active` | Marks the current page: sets `aria-current="page"` and draws the marker |
| `disabled` | The item stays in the arrow-key order and screen readers read it as dimmed (`aria-disabled`), but a click, Enter or a middle click does nothing, and the pointer highlight skips it |
| `unread` | Shows the label in bold, and describes the item as unread to screen readers |
| `category` | On by default. On a group's parent button, the whole row folds the children. Set it to false when the parent button runs its own action, such as `router.navigate`: it then gets a separate fold button like a link parent |

Put an element with the `rubySidebarItemTrailing` attribute inside an item to add content at the end
of its row, after the count, such as a status dot. It fades out in the icon rail with the label.

## The phone drawer

Below 760px, with `mobile="drawer"` (the default), the sidebar leaves the screen and opens from
`side` as a modal drawer.

- Open it with a `rubySidebarTrigger` button, the two-way `open` model, `setOpen()` or the
  `shortcut`. The trigger must sit somewhere inside `ruby-sidebar`. It hides itself unless the
  sidebar is a drawer or has slid offscreen, so you can leave it in place on wide screens.
- Escape, a tap on the scrim, the close button or a swipe towards the edge closes it. A swipe
  closes past 30% of the width or on a quick flick.
- Picking a `rubySidebarItem` closes it, and so does a link or action button in `rubySidebarTop`
  or `rubySidebarFooter`. Folding a category, popup triggers, toggle buttons and field controls
  keep it open.
- Widening the window past 760px closes it. `setOpen()` has no effect outside the drawer layout.
- The page scrolls, whatever `scroll` says, so the address bar can still collapse.

To open or close it from your own code:

```ts
import { viewChild } from '@angular/core';
import { RubySidebar } from '@reazndev/ruby-ui/sidebar';

private readonly sidebar = viewChild.required(RubySidebar);

showNavigation(): void {
  this.sidebar().setOpen(true);
}
```

## The icon rail and collapsing

On wide screens, `collapsed` (two-way) folds the sidebar to its icon rail. On phones,
`mobile="rail"` keeps the rail on screen in place of the drawer.

- `collapseMode="offscreen"` slides the whole column away in place of showing a rail. Put a
  `rubySidebarTrigger` inside `rubySidebarMain` or `rubySidebarBar` so people can bring it back.
- `collapsible` (default true): set it to false when the items have no icons, so the rail would be
  empty. It removes the toggle, and on wide screens it also ignores `collapsed` (including
  offscreen) and the shortcut.
- `persist="workspace.sidebar"` remembers the desktop collapse preference in local storage. Use a
  separate key per workspace.
- `shortcut="mod+b"` toggles the sidebar or the drawer with ⌘B on Apple devices and Ctrl+B
  elsewhere. It leaves text fields alone.
- In the rail, each item shows its `label` in a tooltip to the right of the icon, and the tooltip
  glides from item to item.
- Group children fold away. The header, top and footer slots fade out.

To keep part of a top or footer block, such as the avatar of an account row, put the
`rubySidebarRail` attribute on a direct child of the block. That child stays and its siblings fade.
A `rubySidebarItem` keeps its icon there. Other content stays at the start of the rail, so pad it to
sit in the middle of the rail's 42px content width: a 28px avatar needs 7px.

```html
<div rubySidebarFooter class="account">
  <ruby-avatar rubySidebarRail name="Tess Ruby" [size]="28" />
  <span><b>Tess Ruby</b><small>tess&#64;rubylabs.dev</small></span>
</div>
```

## Patterns

### Nested destinations and row actions

Nest a section to indent its links. A `label` adds a folding button. Omit it for a group that stays open.
Put the link and `rubySidebarItemAction` button side by side inside a `div` so each has its own keyboard target.
Actions hide in the icon rail, so keep the same command available on the destination page.

```html
<ruby-sidebar-section label="Workspace">
  <div>
    <a rubySidebarItem href="/projects" label="Projects"></a>
    <button rubyButton rubySidebarItemAction variant="ghost">New</button>
  </div>
  <ruby-sidebar-section label="Pinned projects">
    <a rubySidebarItem href="/projects/web" label="Web"></a>
  </ruby-sidebar-section>
</ruby-sidebar-section>
```

### Nested items

Wrap a parent and its children in `ruby-sidebar-group`. The first item is the parent, with its icon.
The items after it are its children, without icons. They start under the parent's label, beside a
thin guide line that runs down from the parent's icon. On the current child the line brightens into
a short bar, which slides along with the active marker. Nesting goes one level deep.

The parent's element decides what its row does:

| Parent | Clicking its row | Use it for |
|---|---|---|
| `button` | Folds and unfolds the children. In the collapsed desktop rail it opens the sidebar with the children shown. With `[category]="false"` it runs only its own click, like a link parent | A category with no page of its own, such as Network or Settings |
| `a` | Opens the parent's page. The chevron at the end of the row folds the children | A page that also has subpages |

The chevron always shows, pointing down while the children show and to the side while they are
folded. Groups start open; bind `[(open)]` to start one folded or to remember the choice.

```html
<ruby-sidebar-section label="Projects">
  <ruby-sidebar-group [(open)]="designOpen">
    <button rubySidebarItem type="button" label="Design system" [icon]="rubyLayers"></button>
    <a rubySidebarItem href="/design/tokens" label="Tokens"></a>
    <a rubySidebarItem href="/design/components" label="Components" active></a>
  </ruby-sidebar-group>
</ruby-sidebar-section>
```

While the current page is a hidden child, folded or in the rail, the parent carries the active
marker for it. Search treats the parent's label like a section name: "design" finds the children,
and a matching child keeps its parent in the results.

### Header and footer

The header, top and footer slots take any content, so you can build a workspace switcher, a plan
tag or an account row from your own markup or other components. Give each footer block its own
element.

```html
<ruby-sidebar label="Workspace">
  <span rubySidebarHeader class="brand">Ruby Labs <ruby-badge>Free</ruby-badge></span>
  …
  <div rubySidebarFooter>
    <a rubySidebarItem href="/docs" label="Docs" [icon]="rubyBookOpen"></a>
    <a rubySidebarItem href="/help" label="Help" [icon]="rubyLifeBuoy"></a>
  </div>
  <div rubySidebarFooter class="account">
    <ruby-avatar name="Tess Ruby" [size]="28" />
    <span><b>Tess Ruby</b><small>tess&#64;rubylabs.dev</small></span>
  </div>
  <div rubySidebarMain>…</div>
</ruby-sidebar>
```

### Search

Bind the text from your search field to `query`. The sidebar matches labels, section names and
common English terms. For example, "preferences" finds Settings and "invoices" finds Billing.
Use `keywords` for names your team uses or translations. The search runs locally.

```html
<ruby-sidebar [query]="query()" label="Workspace">
  <ruby-field rubySidebarTop rubySearch>
    <input rubyInput type="search" aria-label="Search pages" [value]="query()"
           (input)="query.set($any($event.target).value)" />
    <button rubySearchClear (click)="query.set('')"></button>
  </ruby-field>
  <ruby-sidebar-section label="Account">
    <a rubySidebarItem href="/billing" label="Billing" [keywords]="['renewal', 'VAT']"></a>
    <a rubySidebarItem href="/settings" label="Settings"></a>
  </ruby-sidebar-section>
  <div rubySidebarMain>…</div>
</ruby-sidebar>
```

Import `RubySearchImports` from `@reazndev/ruby-ui/search` alongside `RubySidebarImports` and declare
`readonly query = signal('')`.
Matching sections open while you search. Clearing the field restores the sections you had open.
Keyboard navigation skips hidden destinations.

To match your own way, pass `searchPredicate`. It replaces the built-in search and gets the query
and each destination's `label`, `keywords` and `context` (the names of its section and parent item).
Return true to keep the destination. Parents of a match stay in the results, and sections still open
while you search.

```ts
import { type RubySidebarSearchPredicate } from '@reazndev/ruby-ui/navigation';

readonly startsWith: RubySidebarSearchPredicate = (query, item) =>
  item.label.toLowerCase().startsWith(query.trim().toLowerCase());
```

```html
<ruby-sidebar [query]="query()" [searchPredicate]="startsWith">…</ruby-sidebar>
```

To filter a second list with the same rules, import `sidebarSearch` and call
`const score = sidebarSearch(query)` once per query. For each destination, call
`score(label, keywords, sectionNames)`. Keep scores above zero and sort highest first.

### Page actions bar

Put page actions in a `rubySidebarBar` element. It sits above the panel's content, so the content
scrolls under it and the scrollbar and top fade start below it, like Linear. While the page scrolls
instead (the phone drawer, or `scroll="page"`), it sticks to the top of the screen: give it a
background there so content doesn't show through.

```html
<ruby-sidebar label="Workspace">
  …
  <header rubySidebarBar class="bar">…</header>
  <div rubySidebarMain>…</div>
</ruby-sidebar>
```

### Routing with a scrolling panel

With `scroll="panel"`, add `withRubyPanelScrolling()` to `provideRuby` (or `provideRubyPanelScrolling()`
next to `provideRouter`). The router then
scrolls the panel: a new page starts at the top, Back restores the position and `#fragment` links
land on their heading. Without it the router scrolls the window, which does not move.

```ts
import { provideRuby } from '@reazndev/ruby-ui';
import { withRubyPanelScrolling } from '@reazndev/ruby-ui/services';

providers: [
  provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })),
  provideRuby({}, withRubyPanelScrolling()),
]
```

A [table of contents](table-of-contents.md) inside the panel follows the panel's scroll without a
`scrollRoot`.

### Bottom navigation

For three or four phone destinations, keep the labels visible. Put the navigation after the scrolling main panel in a full-height flex column so it never covers the last row. Use it in place of the sidebar on small screens.

```ts
import { RouterLink, RouterLinkActive } from '@angular/router';
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
// imports: [RubyButtonImports, RouterLink, RouterLinkActive]
```

```html
<nav class="phone-nav" aria-label="Main">
  <a rubyButton size="lg" routerLink="/inbox" routerLinkActive="current" ariaCurrentWhenActive="page">Inbox</a>
  <a rubyButton size="lg" routerLink="/projects" routerLinkActive="current" ariaCurrentWhenActive="page">Projects</a>
  <a rubyButton size="lg" routerLink="/settings" routerLinkActive="current" ariaCurrentWhenActive="page">Settings</a>
</nav>
```

```scss
.phone-nav {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-evenly;
  gap: 4px;
  padding: 8px 4px max(8px, env(safe-area-inset-bottom));
}
.phone-nav .current { color: var(--fg); text-decoration: underline; }
```

## Design advice

- One active item at a time. Set `active` from the current route, not from a click handler alone.
- Two or three sections. Fold the secondary ones with `[(open)]` instead of adding a fourth.
- Badges carry a count only (a number or a short string such as "4" or "9+").
- Mark new activity with `unread` before reaching for a badge. Use the badge when the count matters.
- Prefer hiding a destination the user can never reach. Use `disabled` when they can unlock it, and
  explain how on the page or in a tooltip.
- Put the page's cards inside `rubySidebarMain`. The chrome behind the sidebar is on the
  [−1 layer](../terms.md#layers) and the main panel is ground, so −1 cards sink one step again.
  Don't restyle those layers.
- Give every item the same icon style. The rail is icons only.
- Give a group's parent an icon: in the rail it stands for the whole group. Leave the children
  without icons. The guide line already ties them to the parent.

## Accessibility and motion

- A group is a `role="group"` named after its parent. A button parent carries `aria-expanded`
  itself, and its chevron is only decoration. A link parent gets the chevron as a separate button
  with `aria-expanded`, named "<parent> subitems" (`sidebarChildren` in the labels). Folded or in
  the rail, the children leave the tab order.
- Arrow keys, Home and End move between visible links in the labelled `nav`. If you fold the
  section that holds the current tab stop, Tab can still reach the first visible link.
- The open drawer is a modal dialog (`role="dialog"`, `aria-modal`, named by `label`) and focus
  stays inside it. When it closes, focus returns to the trigger, or to the element that had focus
  when you called `setOpen(true)`, without scrolling the page.
- An `unread` item keeps its label as its name and adds the `sidebarUnread` label ("Unread") as
  its description (`aria-description`). Replace the text with `provideRubyLabels`.
- The collapse toggle announces its state (`aria-expanded`) and its label (Collapse or Expand).
- On touch screens, page links and section toggles are at least 40px high.
- The nav scrolls on its own and fades its edges while more items hide there. The header, top and
  footer slots stay in place.
- One highlight follows the pointer between links. The current page stays marked as you hover.
- The marker follows the current row as sections above it fold or expand. The drawer follows a
  swipe, and long labels fade at the edge.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-sidebar-width` | Expanded width | 224px |
| `--ruby-sidebar-row-height` | Item height, also in the phone drawer | 34px; `--h-lg` (40px) in the drawer |
| `--ruby-sidebar-row-radius` | Item corner radius; the active pill follows it | 11px |
| `--ruby-sidebar-font-size` | Item label size | 13px |
| `--ruby-sidebar-divider` | Hairlines under the header and above the last footer block; `transparent` hides them | `--row-line` |
| `--ruby-sidebar-guide` | Guide line beside a group's children | `--row-line` |
| `--ruby-sidebar-guide-bar` | Bar on the guide line at the current child | `--fg-2` |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Content that is not in a slot or in the items lands in the nav column. Keep fields and links out
  of the nav: its hover zone lights the nearest item. Wrap the page in `rubySidebarMain` or it
  lands in the sidebar.
- The nav only scrolls when the sidebar has a height to fill. With `scroll="page"` in a page that
  scrolls the window, make the sidebar column sticky with a viewport height.
- With `scroll="panel"`, window scroll locks (menus that block scroll) do not stop the panel, so an
  open menu follows its trigger as the panel scrolls. Modal dialogs and drawers are unaffected: their
  scrim catches the wheel.
- In nested sidebars, only the outermost one tells the router and the table of contents what
  scrolls, and each opens only its own drawer.
- `label` is required on every `rubySidebarItem`.
- A footer block with `overflow: hidden` clips its own hairline, which reaches past its edges.
- To drop the guide marks, set both `--ruby-sidebar-guide` and `--ruby-sidebar-guide-bar` to `transparent`.
