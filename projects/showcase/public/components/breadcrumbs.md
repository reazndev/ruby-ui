---
name: Breadcrumbs
group: Navigation
classes: [RubyBreadcrumbs]
selectors: [ruby-breadcrumbs]
showcase: /breadcrumbs
summary: The path from the top of the app down to the current page, with the middle folded into a menu when it runs long; reach for it in deep hierarchies
layer: "−1 (tray), +1 (current page pill)"
related: [navigation-menu, sidebar, tabs, menu]
---

# Breadcrumbs

## Example structure

```text
ruby-breadcrumbs
```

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
import { RubyBreadcrumbs, RubyCrumb } from '@reazndev/ruby-ui/navigation';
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
| `ruby-breadcrumbs` | `items: readonly RubyCrumb[] = required`<br>`max: number = 4`<br>`label: string = 'Breadcrumb'`<br>`(navigate): RubyCrumb` |
<!-- api:end -->

## Options

- `max` (default 4): the most crumbs shown, the current page included. When the middle folds, the
  first crumb and the last few stay visible, and the rest go into a `…` menu. The component also
  folds further by itself when a label is cut off.
- `label` (default `Breadcrumb`): names the navigation landmark.
- Set `link` to Angular router commands, a URL string or a `UrlTree`. The crumb remains a link
  that opens in a new tab on middle-click. Use `href` for native navigation. Without either,
  the crumb is a button. If both are set, `link` wins.
- `RubyCrumb` `icon`: an icon before the label; the showcase uses it on Home.
- `RubyCrumb` `siblings`: the other places at that level, such as the other projects next to the one
  in the trail. Hovering the crumb lists them in a menu; picking one emits `(navigate)` with it. The
  crumb's own click still navigates. Leave the crumb itself out of the list.
- `(navigate)` emits the selected crumb. Only handle routing yourself for button crumbs.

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
  in place. The hover pill follows the nearest crumb. Resizing the window refits the trail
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

- After a click, the hover menu waits for pointer movement before opening again.

## Complete example

```ts
import { Component, computed, signal } from '@angular/core';
import { RubyBreadcrumbs, RubyCrumb } from '@reazndev/ruby-ui/navigation';
import { rubyHouse } from '@reazndev/ruby-ui/icons';

const HOME: RubyCrumb = { label: 'Home', icon: rubyHouse };

const crumbs = (...labels: string[]): RubyCrumb[] => labels.map((label) => ({ label }));

const LEVELS: readonly (readonly RubyCrumb[])[] = [
  [HOME],
  crumbs('Projects'),
  crumbs('Ruby', 'Sapphire', 'Emerald'),
  crumbs('Components', 'Foundations', 'Tokens'),
  crumbs('Navigation', 'Pickers', 'Media', 'Overlays'),
  crumbs('Breadcrumbs', 'Tabs', 'Sidebar', 'Pagination'),
];

class Trail {
  readonly depth;
  readonly crumbs;
  /** Walked from where it started, so the stage offers Reset. */
  readonly changed;
  private readonly picks;
  private readonly levels: readonly (readonly RubyCrumb[])[];

  constructor(levels: readonly (readonly RubyCrumb[])[]) {
    this.levels = levels;
    this.depth = signal(levels.length);
    this.picks = signal<readonly RubyCrumb[]>(levels.map(([first]) => first));
    this.crumbs = computed(() =>
      this.picks()
        .slice(0, this.depth())
        .map((pick, i) => ({ ...pick, siblings: levels[i].filter((c) => c !== pick) })),
    );
    this.changed = computed(
      () => this.depth() < levels.length || this.picks().some((pick, i) => pick !== levels[i][0]),
    );
  }

  go(crumb: RubyCrumb): void {
    const level = this.levels.findIndex((places) => places.some((c) => c.label === crumb.label));
    const place = this.levels[level].find((c) => c.label === crumb.label)!;
    this.picks.update((picks) => picks.map((pick, i) => (i === level ? place : pick)));
    this.depth.set(level + 1);
  }

  reset(): void {
    this.depth.set(this.levels.length);
    this.picks.set(this.levels.map(([first]) => first));
  }
}

@Component({
  selector: 'app-example',
  imports: [RubyBreadcrumbs],
  templateUrl: './example.html',
})
export class Example {
  protected readonly trail = new Trail(LEVELS);
}
```

```html
<ruby-breadcrumbs [items]="trail.crumbs()" (navigate)="trail.go($event)" />
```
