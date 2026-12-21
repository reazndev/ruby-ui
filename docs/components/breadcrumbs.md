---
name: Breadcrumbs
group: Navigation
classes: [RubyBreadcrumbs, RubyCrumbTemplate]
selectors: [ruby-breadcrumbs, ng-template[rubyCrumb]]
showcase: /breadcrumbs
summary: The path from the top of the app down to the current page, with the middle folded into a menu when it runs long; reach for it in deep hierarchies
layer: "−1 (tray), +1 (current page pill)"
related: [navigation-menu, sidebar, tabs, menu]
---

# Breadcrumbs

The trail from the top of the app to the current page, in a tray with the current page as a sunken
pill. Long trails fold their middle into a menu.

## Use it when / not when

- Showing where a page sits in a hierarchy (Projects / Ruby / Components / Breadcrumbs).
- A single-level page has nothing to trail: leave it out.
- Moving between sibling pages: [tabs](tabs.md) or [sidebar](sidebar.md).
- Going back one step: give the page a back button instead.
- A menu of actions for the current page: [menu](menu.md).

## Quick start

```ts
import { rubyHouse } from '@reazndev/ruby-ui/icons';
import { RubyBreadcrumbs } from '@reazndev/ruby-ui/breadcrumbs';
import { RubyCrumb } from '@reazndev/ruby-ui/navigation';
// imports: [RubyBreadcrumbs]

readonly crumbs: RubyCrumb[] = [
  { label: 'Home', href: '/', icon: rubyHouse },
  { label: 'Projects', href: '/projects' },
  { label: 'Ruby' },
];
```

```html
<ruby-breadcrumbs [items]="crumbs" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-breadcrumbs` (RubyBreadcrumbs) | `items: readonly RubyCrumb[] = required`<br>`max: number = 4`<br>`label: string = 'Breadcrumb'`<br>`(navigate): RubyCrumb` |
| `ng-template[rubyCrumb]` (RubyCrumbTemplate) | – |
<!-- api:end -->

## Options

- `max` (default 4): the most crumbs shown, the current page included. When the middle folds, the
  first crumb and the last few stay visible, and the rest go into a `…` menu. The component also
  folds further by itself when a label is cut off. Set the default for an app or a route with
  `provideRubyDefaults({ breadcrumbs: { max: 3 } })` ([configuration](../configuration.md)); `max`
  on the element wins.
- `label` (default `Breadcrumb`): names the navigation landmark.
- Set `link` to Angular router commands, a URL string or a `UrlTree`. The crumb remains a link
  that opens in a new tab on middle-click. Use `href` for native navigation. Without either,
  the crumb is a button. If both are set, `link` wins.
- `RubyCrumb` `icon`: an icon before the label; the showcase uses it on Home.
- `RubyCrumb` `siblings`: the other places at that level, such as the other projects next to the one
  in the trail. Hovering the crumb lists them in a menu; picking one emits `(navigate)` with it. The
  crumb's own click still navigates. Leave the crumb itself out of the list.
- `(navigate)` emits the selected crumb. Only handle routing yourself for button crumbs.
- `ng-template rubyCrumb` (`RubyCrumbTemplate`): your own content in place of each label, in the
  trail, on the current page and in the fold and sibling menus. The context is the crumb, `place`
  (`trail`, `page` or `menu`) and `icon`, the icon the default content would show there. The crumb
  keeps its link or button and takes the crumb's `label` as its accessible name, so an icon-only
  template still reads out.

## Patterns

```html
<!-- Narrow page header: fold early -->
<ruby-breadcrumbs [items]="crumbs" [max]="3" />

<!-- Tell the router or analytics which crumb was clicked -->
<ruby-breadcrumbs [items]="crumbs" (navigate)="goTo($event)" />
```

```ts
// Jump sideways: hovering "Ruby" lists the other projects
readonly crumbs: RubyCrumb[] = [
  { label: 'Home', href: '/', icon: rubyHouse },
  { label: 'Ruby', link: ['/p', 'ruby'], siblings: [{ label: 'Sapphire', link: ['/p', 'sapphire'] }] },
  { label: 'Settings' },
];
```

```html
<!-- Mark the current page as a draft; import RubyCrumbTemplate, RubyIcon and RubyBadge too -->
<ruby-breadcrumbs [items]="crumbs">
  <ng-template rubyCrumb let-crumb let-place="place" let-icon="icon">
    @if (icon) {
      <ruby-icon [icon]="icon" />
    }
    {{ crumb.label }}
    @if (place === 'page') {
      <ruby-badge>Draft</ruby-badge>
    }
  </ng-template>
</ruby-breadcrumbs>
```

## Design advice

- Keep labels short. The component cuts labels to fit; the menu shows the full label.
- Put the trail above the page title, not inside a card.
- Don't link the current page. The last crumb is the page you are on and is shown as text.

## Accessibility and motion

- The trail is a `nav` named by `label`, with an ordered list. Separators are hidden from screen
  readers.
- The current page is marked as the current page by ng-primitives, so it is not announced as a link.
  With `siblings` it becomes a button that opens their menu. When Enter turns a link or button
  into the current page, keyboard focus follows it.
- Hover leaves the menu closed while focus is on another control. Press ArrowDown on the crumb
  to open its menu from the keyboard.
- A crumb with `siblings` opens their menu on hover (after 90ms; it stays open while the pointer
  moves into it) or on ArrowDown when focused. Only those crumbs announce a menu. Moving to the
  next crumb with siblings, the open menu glides over to it as one box and its items swap. Touch has no hover,
  so on phones the siblings are not reachable from the crumb.
- The overflow button is labelled with how many crumbs it hides ("Show 2 more") and opens a menu,
  which the keyboard can use.
- When you go up a level, the old crumbs fold away as the new current page changes width.
  Going deeper or resetting the trail opens space for each new crumb. The sunken pill keeps
  the same inset from the end of the tray throughout. Picking a sibling keeps its separator
  in place. A shorter trail shows as many crumbs as fit right away, so a folded trail opens up when
  you go up. The hover pill follows the nearest crumb. Resizing the window refits the trail
  without animation.
  Long labels fade out at the edge instead of ending in "…".

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-breadcrumbs-height` | Height of each crumb; the tray adds 3px around it | `--h-sm` (28px); `--h-lg` minus 6px on phones |
| `--ruby-breadcrumbs-radius` | Corner radius of the tray, crumbs and highlights | `--r` (pill) |
| `--ruby-breadcrumbs-font-size` | Label size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- The last item is always the current page, even if it has an `href`. It renders as text, or as a
  button when it has `siblings`.
- `items` is read as a whole. Pass a new array when the trail changes; mutating the same array does
  not update the trail.
- Values of `max` below 2 behave as 2.
- A `rubyCrumb` template replaces the icon as well as the label. Draw `icon` from the context to
  keep it. Keep the content inline and free of buttons and links: it sits inside one.

- After a click, the hover menu waits for pointer movement before opening again.
