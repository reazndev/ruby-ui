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

The showcase uses one segmented control in the footer to switch between Base and Ruby.
Changing the appearance keeps the mobile drawer open.

A collapsible app sidebar with sections, a sunken active item that slides between items, and a
drawer on phones, next to the main content.

On touch screens, page links and section toggles each have at least 40 px of height.

## Use it when / not when

- The main navigation of an app with several destinations that stay visible (Inbox, Calendar, Projects).
- A marketing site or a short header menu: [navigation-menu](navigation-menu.md).
- Switching views inside one page: [tabs](tabs.md).
- Put page actions in a `rubySidebarBar` header above the main panel's content.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyInbox, rubyMenu, rubyStar } from '@reazndev/ruby-ui/icons';
import { RubySidebarImports } from '@reazndev/ruby-ui/navigation';
// imports: [RubySidebarImports, RubyButtonImports]

protected readonly rubyStar = rubyStar;

readonly rubyInbox = rubyInbox;
readonly rubyMenu = rubyMenu;
readonly collapsed = signal(false);
```

```html
<ruby-sidebar [(collapsed)]="collapsed" label="Workspace">
  <span rubySidebarHeader>Ruby Labs</span>
  <ruby-sidebar-section>
    <a rubySidebarItem href="/inbox" label="Inbox" [icon]="rubyInbox" badge="4" active></a>
  </ruby-sidebar-section>
  <div rubySidebarMain>
    <button rubyIconButton rubySidebarTrigger [icon]="rubyMenu" aria-label="Open navigation"></button>
    …
  </div>
</ruby-sidebar>
```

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

Phone behaviour, set with `mobile`, applies below 760px (the shell breakpoint).

| `mobile` | Looks like on a phone | Use it for |
|---|---|---|
| `drawer` (default) | The sidebar leaves the screen and opens from the selected side, opened by `rubySidebarTrigger` | Most apps |
| `rail` | The sidebar stays as its icon rail | Tools where icons alone are enough to find the place |

| `scroll` | What scrolls | Use it for |
|---|---|---|
| `panel` (default) | The main panel scrolls inside a frame that stays still, so its gap and corners stay in view. The sidebar fills its container, up to the screen's height | App shells |
| `page` | The window scrolls and the panel grows with its content | A frame inside a longer page, such as an embedded example |

The phone drawer always scrolls the page, so the address bar can still collapse.

- `side` defaults to `start` (left in LTR, right in RTL). Use `end` for the other edge or `left` and `right` for a fixed edge. The phone drawer follows the same choice.
- `collapsed` (two-way) folds the desktop sidebar to its icon rail by default. To slide the whole column away, set `collapseMode="offscreen"` and put a `rubySidebarTrigger` button inside `rubySidebarMain` or `rubySidebarBar` so people can bring it back.
- `collapsible` (default true): set it to false to drop the toggle when the items have no icons, so
  the rail would be empty.
- `label` (default `Sidebar`): names the navigation landmark, and the drawer dialog when it is open.
- `open` (two-way, default false): the drawer state on phones.
- `[rubySidebarHeader]` slot: shares the top row with the collapse toggle, for a workspace name or
  logo. The row grows to fit a taller header. When it is there, a hairline runs under the row
  across the whole column.
- `[rubySidebarTop]` slot: sits under the header and stays put while the nav scrolls. Use it for a
  filter or search field, or a compose button.
- `[rubySidebarFooter]` slot: pinned to the bottom of the sidebar, for secondary links and settings.
  Several footer blocks stack in order. The last one sits under a hairline across the whole
  column, which suits an account row. See [Header and footer](#header-and-footer).
- `[rubySidebarBar]` slot: page actions above the main panel's content. See [Page actions bar](#page-actions-bar).
- `ruby-sidebar-section` `label` sets a folding heading. Without a label the section has no heading and
  stays open. `open` (two-way, default true) folds it. The heading's chevron shows on hover and
  focus, and always on touch screens.
- `ruby-sidebar-group` nests one level: see [Nested items](#nested-items).
- `persist` on `ruby-sidebar-section` or `ruby-sidebar-group`: a local storage key that remembers
  whether it is open. Empty (the default) stores nothing.

| `rubySidebarItem` input | What it does |
|---|---|
| `disabled` | The item stays in the arrow-key order and screen readers read it as dimmed (`aria-disabled`), but a click, Enter or a middle click does nothing, and the pointer highlight skips it |
| `unread` | Shows the label in bold, as Slack marks unread channels, and describes the item as unread to screen readers |
| `category` | On by default. On a group's parent button, the whole row folds the children. Set it to false when the parent button runs its own action, such as `router.navigate`: it then gets a separate fold button like a link parent |

Put an element with the `rubySidebarItemTrailing` attribute inside an item to add content at the end
of its row, after the count, such as a status dot. It fades out in the icon rail with the label.

## Patterns

Set `persist="workspace.sidebar"` to remember the desktop collapse preference in local storage.
Use a separate key per workspace. The drawer always starts closed unless you bind `open`.

Set `shortcut="mod+b"` to toggle the desktop sidebar or phone drawer with ⌘B on Apple devices
and Ctrl+B elsewhere. The shortcut leaves text fields alone. Both options are off by default.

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

### Bottom navigation

For three or four phone destinations, keep the labels visible. Put the navigation after the scrolling main panel in a full-height flex column so it never covers the last row. Use it in place of the sidebar on small screens.

```ts
import { RouterLink, RouterLinkActive } from '@angular/router';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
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

Import `RubySearchImports` alongside `RubySidebarImports` and declare `readonly query = signal('')`.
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

### Nested items

Wrap a parent and its children in `ruby-sidebar-group`. The first item is the parent, with its icon.
The items after it are its children, without icons. They start under the parent's label, beside a
thin guide line that runs down from the parent's icon. On the current child the line brightens into
a short bar, which slides along with the active marker. Nesting goes one level deep.

The parent's element decides what its row does:

| Parent | Clicking its row | Use it for |
|---|---|---|
| `button` | Folds and unfolds the children. In the icon rail it opens the sidebar with the children shown. With `[category]="false"` it runs only its own click, like a link parent | A category with no page of its own, such as Network or Settings |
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

### Header and footer

The header, top and footer slots take any content, so you can build a workspace switcher, a plan
tag or an account row from your own markup or other components. Hairlines separate the header
and the last footer block from the nav. Give each footer block its own element.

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

In the icon rail the header, top and footer slots fade out. To keep part of a top or footer block,
such as the avatar of an account row or a footer link, put the `rubySidebarRail` attribute on a
direct child of the block. That child stays and its siblings fade. A `rubySidebarItem` keeps its
icon there, like the items in the nav. Other content stays at the start of the rail, so pad it to
sit in the middle of the rail's 42px content width: a 28px avatar needs 7px.

```html
<div rubySidebarFooter class="account">
  <ruby-avatar rubySidebarRail name="Tess Ruby" [size]="28" />
  <span><b>Tess Ruby</b><small>tess&#64;rubylabs.dev</small></span>
</div>
```

In the icon rail the children fold away too. While the current page is a hidden child, folded or in
the rail, the parent carries the active marker for it. Search treats the parent's label like a section name: "design" finds
the children, and a matching child keeps its parent in the results.

### Layout

```html
<!-- Start collapsed to the rail on wide screens -->
<ruby-sidebar [collapsed]="true" mobile="rail" label="Workspace rail">…</ruby-sidebar>

<!-- A folding section with a badge on one item -->
<ruby-sidebar-section label="Projects" [(open)]="projectsOpen">
  <a rubySidebarItem href="/p/portfolio" label="Portfolio" [icon]="rubyStar" [active]="current() === 'portfolio'"></a>
</ruby-sidebar-section>

<!-- A long list with a pinned filter and footer, and no rail -->
<ruby-sidebar [collapsible]="false" label="Pages">
  <a rubySidebarHeader routerLink="/">Docs</a>
  <ruby-field rubySidebarTop rubySearch>…</ruby-field>
  <ruby-sidebar-section label="Guides">…</ruby-sidebar-section>
  <div rubySidebarFooter><a href="/changelog">Changelog</a></div>
  <div rubySidebarMain>…</div>
</ruby-sidebar>

<!-- Phone header with the drawer trigger, placed in the main content -->
<div rubySidebarMain>
  <header>
    <button rubyIconButton rubySidebarTrigger [icon]="rubyMenu" aria-label="Open navigation"></button>
    <h1>Inbox</h1>
  </header>
</div>
```

## Design advice

- One active item at a time. Set `active` from the current route, not from a click handler alone.
- Two or three sections. Fold the secondary ones with `[(open)]` instead of adding a fourth.
- Badges carry a count only (a number or a short string such as "4" or "9+").
- Mark new activity with `unread` before reaching for a badge. Use the badge when the count matters.
- Prefer hiding a destination the user can never reach. Use `disabled` when they can unlock it, and
  explain how on the page or in a tooltip.
- Put the page's cards inside `rubySidebarMain`. The chrome behind the sidebar is −1 and the main
  panel is ground, so −1 cards sink one step again. Don't restyle those layers.
- Give every item the same icon style. The rail is icons only when collapsed.
- Give a group's parent an icon: in the rail it stands for the whole group. Leave the children
  without icons. The guide line already ties them to the parent.

## Accessibility and motion

- A group is a `role="group"` named after its parent. A button parent carries `aria-expanded`
  itself, and its chevron is only decoration. A link parent gets the chevron as a separate button
  with `aria-expanded`, named "<parent> subitems" (`sidebarChildren` in the labels). Folded or in
  the rail, the children leave the tab order.
- Arrow keys, Home and End move between visible links in the labelled `nav`. If you fold the
  section that holds the current tab stop, Tab can still reach the first visible link.
- When the drawer opens on a phone it becomes a modal dialog (`role="dialog"`, `aria-modal`, named by
  `label`) and focus stays inside it. Escape, a tap on the scrim, picking an item or swiping it
  towards the edge closes it, and focus returns to the trigger without scrolling the page. A swipe closes the drawer past 30%
  of its width or on a quick flick; a shorter one lets it ease back.
- Icons move to the center of the rail as the sidebar narrows.
- An `unread` item keeps its label as its name and adds the `sidebarUnread` label ("Unread") as
  its description (`aria-description`). Replace the text with `provideRubyLabels`.
- The collapse toggle announces its state (`aria-expanded`) and its label (Collapse or Expand).
- The nav scrolls on its own and fades its edges while more items hide there. The header, top and
  footer slots stay in place.
- One highlight follows the pointer between links. The current page stays marked as you hover.
- The selection marker follows the selected row as sections above it fold or expand.
- The drawer follows a swipe. Sections can reverse direction midway through a fold. Labels fade in as the sidebar expands, and long labels fade at the edge.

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

- Content that is not in `rubySidebarHeader`, `rubySidebarTop`, `rubySidebarFooter`, `rubySidebarBar`, `rubySidebarMain` or
  the items is projected into the nav column. Keep fields and links out of the nav: its hover zone
  lights the nearest item. Wrap the main content in `rubySidebarMain` or it lands in the sidebar.
- `rubySidebarTrigger` hides itself unless the sidebar is a drawer, so it is safe to leave in place on
  wide screens. It must sit somewhere inside `ruby-sidebar`.
- The nav only scrolls when the sidebar has a height to fill. With `scroll="page"` in a page that
  scrolls the window, make the sidebar column sticky with a viewport height.
- With `scroll="panel"`, window scroll locks (menus that block scroll) do not stop the panel, so an
  open menu follows its trigger as the panel scrolls. Modal dialogs and drawers are unaffected: their
  scrim catches the wheel.
- Only the outermost sidebar tells the router and the table of contents what scrolls. A sidebar
  nested in another one's panel scrolls only its own content.
- A sidebar nested in another one's main panel opens only its own drawer.
- The drawer only exists below 760px. With `mobile="rail"` the sidebar stays as the rail on phones.
- `label` is required on every `rubySidebarItem`, even when the sidebar is collapsed to its rail.
  There it shows in a tooltip to the right of the icon. The tooltip glides from item to item as the
  pointer moves down the rail.

- A footer block with `overflow: hidden` clips its own hairline, which reaches past its edges.
- To drop the guide marks, set both `--ruby-sidebar-guide` and `--ruby-sidebar-guide-bar` to `transparent`.
- The mobile drawer stays open when someone folds a category, and closes when they pick any other `rubySidebarItem` or a link or action button in `rubySidebarTop` or `rubySidebarFooter`. Popup triggers, toggle buttons and field controls keep it open.
