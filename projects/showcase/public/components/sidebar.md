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

## Example structure

```text
ruby-sidebar
  span rubySidebarHeader
    i
  ruby-sidebar-section
    a rubySidebarItem
  ruby-sidebar-section
    ruby-sidebar-group
      a rubySidebarItem
      a rubySidebarItem
    a rubySidebarItem
  div rubySidebarMain
    header
      button rubyIconButton rubySidebarTrigger
      h3
    p
```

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
| `ruby-sidebar` (RubySidebar) | `[(collapsed)]: boolean = false`<br>`side: 'start' \| 'end' \| 'left' \| 'right' = 'start'`<br>`collapseMode: 'rail' \| 'offscreen' = 'rail'`<br>`persist: string = ''`<br>`shortcut: string = ''`<br>`collapsible: boolean = true`<br>`label: string = 'Sidebar'`<br>`query: string = ''`<br>`mobile: 'drawer' \| 'rail' = 'drawer'`<br>`scroll: 'panel' \| 'page' = 'panel'`<br>`[(open)]: boolean = false` |
| `ruby-sidebar-section` (RubySidebarSection) | `label: string = –`<br>`[(open)]: boolean = true` |
| `a[rubySidebarItem], button[rubySidebarItem]` (RubySidebarItem) | `label: string = required`<br>`keywords: readonly string[] = []`<br>`icon: RubyIconData = –`<br>`badge: string \| number = –`<br>`active: boolean = false`<br>from primitive: label |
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
- `[rubySidebarTop]` slot: sits under the header and stays put while the nav scrolls. Use it for a
  filter or search field, or a compose button.
- `[rubySidebarFooter]` slot: pinned to the bottom of the sidebar, for secondary links and settings.
- `[rubySidebarBar]` slot: page actions above the main panel's content. See [Page actions bar](#page-actions-bar).
- `ruby-sidebar-section` `label` sets a folding heading. Without a label the section has no heading and
  stays open. `open` (two-way, default true) folds it. The heading's chevron shows on hover and
  focus, and always on touch screens.
- `ruby-sidebar-group` nests one level: see [Nested items](#nested-items).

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

To filter a second list with the same rules, import `sidebarSearch` and call
`const score = sidebarSearch(query)` once per query. For each destination, call
`score(label, keywords, sectionNames)`. Keep scores above zero and sort highest first.

### Nested items

Wrap a parent and its children in `ruby-sidebar-group`. The first item is the parent: a destination
of its own, with its icon. The items after it are its children. They start under the parent's
label and may have an icon of their own. Nesting goes one level deep.

A chevron at the end of the parent's row folds the children away. Like a section heading's, it
shows when the pointer or focus reaches the row, and always on touch screens. The parent's label
still navigates. Groups start open; bind `[(open)]` to start one folded or to remember the choice.

```html
<ruby-sidebar-section label="Projects">
  <ruby-sidebar-group [(open)]="designOpen">
    <a rubySidebarItem href="/design" label="Design system" [icon]="rubyLayers"></a>
    <a rubySidebarItem href="/design/tokens" label="Tokens"></a>
    <a rubySidebarItem href="/design/components" label="Components" active></a>
  </ruby-sidebar-group>
</ruby-sidebar-section>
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
- Put the page's cards inside `rubySidebarMain`. The chrome behind the sidebar is −1 and the main
  panel is ground, so −1 cards sink one step again. Don't restyle those layers.
- Give every item the same icon style. The rail is icons only when collapsed.
- Give a group's parent an icon: in the rail it stands for the whole group. When it has one, give
  the children icons too, so every row keeps the same rhythm.

## Accessibility and motion

- A group is a `role="group"` named after its parent. The chevron is a button beside the parent's
  link with `aria-expanded`, named "<parent> subitems" (`sidebarChildren` in the labels). Folded or
  in the rail, the children leave the tab order.
- Arrow keys, Home and End move between visible links in the labelled `nav`. If you fold the
  section that holds the current tab stop, Tab can still reach the first visible link.
- When the drawer opens on a phone it becomes a modal dialog (`role="dialog"`, `aria-modal`, named by
  `label`) and focus stays inside it. Escape, a tap on the scrim, picking an item or swiping it
  towards the edge closes it, and focus returns to the trigger without scrolling the page. A swipe closes the drawer past 30%
  of its width or on a quick flick; a shorter one lets it ease back.
- Icons move to the center of the rail as the sidebar narrows.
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

- The mobile drawer closes when someone picks a `rubySidebarItem` or a link or action button in `rubySidebarTop` or `rubySidebarFooter`. Popup triggers, toggle buttons and field controls keep it open.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubySidebarImports } from '@reazndev/ruby-ui/navigation';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import {
  rubyCalendar,
  rubyComponent,
  rubyFolder,
  rubyHouse,
  rubyInbox,
  rubyLayers,
  rubyLayoutGrid,
  rubyMenu,
  rubyPalette,
  rubySettings,
  rubyStar,
  rubyUsers,
  type RubyIconData,
} from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubySidebarImports, RubyButtonImports],
  templateUrl: './example.html',
})
export class Example {
  protected readonly projectsOpen = signal(true);
  protected readonly top = [
    { label: 'Home', icon: rubyHouse, badge: undefined },
    { label: 'Inbox', icon: rubyInbox, badge: 4 },
    { label: 'Calendar', icon: rubyCalendar, badge: undefined },
    { label: 'Team', icon: rubyUsers, badge: undefined },
  ];
  protected readonly projects: ReadonlyArray<{
    label: string;
    icon: RubyIconData;
    children?: ReadonlyArray<{ label: string; icon: RubyIconData }>;
  }> = [
    { label: 'Portfolio', icon: rubyStar },
    {
      label: 'Design system',
      icon: rubyLayers,
      children: [
        { label: 'Tokens', icon: rubyPalette },
        { label: 'Components', icon: rubyComponent },
        { label: 'Patterns', icon: rubyLayoutGrid },
      ],
    },
    { label: 'Archive', icon: rubyFolder },
    { label: 'Settings', icon: rubySettings },
  ];
  protected readonly active = signal('Inbox');
  protected readonly menu = rubyMenu;
  protected go(event: Event, label: string): void {
    event.preventDefault();
    this.active.set(label);
  }
}
```

```html
<ruby-sidebar
  class="demo"
  label="Workspace"
>
  <span
    rubySidebarHeader
    class="brand"
    ><i></i>Ruby Labs</span
  >
  <ruby-sidebar-section>
    @for (i of top; track i.label) {
      <a
        rubySidebarItem
        href="#"
        [label]="i.label"
        [icon]="i.icon"
        [badge]="i.badge"
        [active]="active() === i.label"
        (click)="go($event, i.label)"
      ></a>
    }
  </ruby-sidebar-section>
  <ruby-sidebar-section
    label="Projects"
    [(open)]="projectsOpen"
  >
    @for (i of projects; track i.label) {
      @if (i.children) {
        <ruby-sidebar-group>
          <a
            rubySidebarItem
            href="#"
            [label]="i.label"
            [icon]="i.icon"
            [active]="active() === i.label"
            (click)="go($event, i.label)"
          ></a>
          @for (c of i.children; track c.label) {
            <a
              rubySidebarItem
              href="#"
              [label]="c.label"
              [icon]="c.icon"
              [active]="active() === c.label"
              (click)="go($event, c.label)"
            ></a>
          }
        </ruby-sidebar-group>
      } @else {
        <a
          rubySidebarItem
          href="#"
          [label]="i.label"
          [icon]="i.icon"
          [active]="active() === i.label"
          (click)="go($event, i.label)"
        ></a>
      }
    }
  </ruby-sidebar-section>
  <div
    rubySidebarMain
    class="main"
  >
    <header
      ><button
        rubyIconButton
        rubySidebarTrigger
        [icon]="menu"
        aria-label="Open navigation"
      ></button
      ><h3>{{ active() }}</h3></header
    >
    <p>Nothing new here.</p>
  </div>
</ruby-sidebar>
```
