---
name: Command menu
group: Page-level patterns
classes: [RubyCommandMenu, RubyCommandTrigger, RubyCommandOption, RubyCommandItemTemplate, RubyOptionEmptyTemplate]
selectors: [ruby-command-menu, [rubyCommandTrigger], [rubyCommandOption], ng-template[rubyCommandItem], ng-template[rubyOptionEmpty]]
showcase: /command-menu
summary: A ⌘K palette that searches actions and nested pages, with recent picks and a per-item action panel; reach for it as the app-wide jump-to-anything
layer: +1 palette
related: [hotkey, kbd, menu, combobox, button]
---

# Command menu

A ⌘K palette for the whole app: one search field, grouped commands, nested pages, recent picks, and a panel of secondary actions for the highlighted item.

## Use it when / not when

- Use it once per app shell as the "go anywhere, do anything" search. Triggers anywhere open it.
- Picking one value in a form: [combobox](combobox.md) or [select](select.md).
- The actions of one page or row: [menu](menu.md).
- Shortcuts that work on the page without opening a palette: [hotkey](hotkey.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { rubySearch } from '@reazndev/ruby-ui/icons';
import { RubyCommand } from '@reazndev/ruby-ui/patterns';
import { RubyCommandMenuImports } from '@reazndev/ruby-ui/command-menu';
// imports: [RubyCommandMenuImports, RubyButtonImports]

protected readonly rubySearch = rubySearch;
readonly commands: RubyCommand[] = [
  { id: 'new', label: 'New issue', group: 'Create', shortcut: 'mod+shift+n', run: () => this.newIssue() },
  { id: 'go', label: 'Go to', group: 'Navigate', children: [{ id: 'inbox', label: 'Inbox', run: () => this.go('/inbox') }] },
];

newIssue() {
  console.log('new issue');
}

go(path: string) {
  console.log(path);
}
```

```html
<ruby-command-menu #menu [commands]="commands" shortcut="mod+k" />
<button rubyButton [icon]="rubySearch" [rubyCommandTrigger]="menu">Search</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-command-menu` as rubyCommandMenu (RubyCommandMenu) | `commands: readonly RubyCommand[] = required`<br>`placeholder: string = 'Search'`<br>`shortcut: string = ''`<br>`recents: number = 4`<br>`storageKey: string = 'ru-command-recent'`<br>`(ran): RubyCommand`<br>`[(query)]: string = ''`<br>`[(open)]: boolean = false`<br>`filter: boolean = true`<br>`loading: boolean = false`<br>`emptyText: string \| null = null`<br>`canClose: RubyDialogCloseGuard = true` |
| `[rubyCommandTrigger]` (RubyCommandTrigger) | `rubyCommandTrigger: RubyCommandMenu = required` |
| `[rubyCommandOption]` (RubyCommandOption) | `rubyCommandOption: RubyCommandHit = required` |
| `ng-template[rubyCommandItem]` (RubyCommandItemTemplate) | – |
| `ng-template[rubyOptionEmpty]` (RubyOptionEmptyTemplate) | – |
<!-- api:end -->

## Options

| Input | Meaning |
|---|---|
| `commands` (required) | The tree of `RubyCommand`s: `id`, `label`, `group`, `keywords`, `shortcut`, `hint`, `children`, `actions`, `run`, `disabled` |
| `placeholder` | Search placeholder. Default "Search" |
| `shortcut` | Opens the palette, and closes it again from inside, through `canClose`. Leave empty to disable the shortcut. |
| `recents` | How many recent picks show above the list. Default 4; 0 turns them off |
| `storageKey` | localStorage key for recent picks. Default `ru-command-recent` |
| `(ran)` | Emits every command that ran, primary or secondary |
| `[(query)]` | The search text. `(queryChange)` fires on each change, for a server search |
| `[(open)]` | Whether the palette is open. Stays in step with `show()`, `close()`, the shortcut, Escape, the backdrop and the phone sheet's drag |
| `filter` | Ranks and filters `commands` by the query. Default true. Turn it off when `commands` already are the server's results: they keep their order |
| `loading` | Shows skeleton rows in place of the results. They never take the highlight or run |
| `emptyText` | The line shown when nothing matches. Default "No results". For richer content, project `<ng-template rubyOptionEmpty let-query>` |
| `[canClose]` | boolean or guard function, default true. Asked before the user closes the palette. See [Keep a half-done command open](#keep-a-half-done-command-open) |

A command with `disabled: true` stays listed but dimmed. The arrow keys skip it, and Enter, a click or its shortcut does nothing. A disabled secondary action is dimmed in the action panel and its shortcut does nothing.

A command's `hint` is short text on the right ("Page", a count). Its `shortcut` shows as a key chip.

Set an app-wide default with `provideRuby({ defaults: { commandMenu: { recents: 0 } } })`, or with `provideRubyDefaults` for one part of the app. An input on the element wins. See [component defaults](../configuration.md#component-defaults).

## Patterns

```ts
// Nested pages: a command with children opens a page; Backspace on an empty search goes back
{ id: 'theme', label: 'Change theme', children: [
  { id: 'light', label: 'Light', run: () => this.theme.mode.set('light') },
  { id: 'dark', label: 'Dark', run: () => this.theme.mode.set('dark') },
] }
```

```ts
// Secondary actions: the highlighted item's ⌘K panel lists them, and their shortcuts work while it is highlighted
{ id: 'issue-42', label: 'Fix login redirect', group: 'Issues', run: () => this.open(42),
  actions: [{ id: 'close-42', label: 'Close issue', shortcut: 'mod+shift+c', run: () => this.close(42) }] }
```

```html
<!-- Server search: the app fetches on each query and passes the results in their order -->
<ruby-command-menu
  [commands]="results()"
  [filter]="false"
  [loading]="searching()"
  emptyText="No matching issues"
  [(query)]="search"
  [(open)]="paletteOpen"
/>
```

```ts
// Open straight on a nested page, e.g. from a "Change theme" button
this.menu().show(button, 'theme');
```

```html
<!-- Custom row: the menu keeps the row, its highlight, ARIA and keys; you draw the inside -->
<ruby-command-menu [commands]="commands">
  <ng-template rubyCommandItem let-hit let-command="command">
    <ruby-avatar [name]="command.label" [size]="24" />{{ command.label }}
    @if (hit.path.length) { <span>in {{ hit.path[0].label }}</span> }
  </ng-template>
</ruby-command-menu>
```

The custom row uses `ruby-avatar`, so add `RubyAvatar` from `@reazndev/ruby-ui/avatar` to your
component's `imports`.

The row template gets the listed `RubyCommandHit` as `$implicit` (with `path`, the pages above a command found by a search) and its `command`. Each custom row's accessible name stays the command's label.

### Keep a half-done command open

`[canClose]` takes the same guard as the [dialog](dialog-and-alert-dialog.md#keep-unsaved-work-open). It runs when the user presses Escape on an empty search at the top level, clicks the backdrop, drags the phone sheet away or presses the close button. Pressing the menu's `shortcut` while the palette is open asks it too. `reason` is `escape`, `outside`, `swipe`, `close` or `trigger`.

```html
<ruby-command-menu [commands]="commands" [canClose]="keepDraft" />
```

```ts
keepDraft = () => !this.draft() || this.confirmDiscard();
```

- Escape that clears the search or leaves a nested page does not ask.
- A command that runs, `[open]="false"` and `close()` close without asking.
- While a promise is pending, the palette stays open and later attempts are ignored. A sheet dragged away eases back and slides out if the answer is yes.

## Design advice

- Give every command a `group`; groups become section headings, in the order they first appear.
- Write labels as short verbs with their object: "New issue", "Go to inbox".
- Use `keywords` for synonyms ("bug" for an issue), not longer labels.
- Keep `id`s unique across the whole tree. Recent picks are stored by id.
- Mount one menu per app shell. Several menus need different `storageKey`s.

## Accessibility and motion

- Scrolling to either end of the results keeps the page behind the menu still.
- The search field keeps focus and centres the query beside the search icon. Arrow keys move the highlight through the list and wrap at either end. Enter runs the highlighted command.
- In the open palette, `mod+k` opens actions for the highlighted result. With no result it does nothing.
- Escape returns from actions to search, clears the query, goes back a page, or closes the palette.
- The dialog traps focus and returns it to the trigger on close. While open, its keys take priority over the page's hotkeys.
- The palette grows from its trigger and returns to it faster on close. With a shortcut or `show()` without a trigger, it fades in on desktop and rises from the bottom on phones. The highlight slides between rows with the pointer and snaps with the arrow keys. Changing page animates the height, and the page name in the head slides in the direction of travel. At 640px and below it fills the screen as a sheet. Drag its head down to close it: past 30% of its height or with a quick flick it closes, otherwise it eases back. At Instant, it all snaps.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-command-menu-width` | Width of the palette; the phone sheet stays full width | 560px |
| `--ruby-command-menu-row-height` | Height of each command row | 40px × `--density` |
| `--ruby-command-menu-radius` | Corner radius of the palette and the top of the phone sheet | `--r-card` (20px) |
| `--ruby-command-menu-font-size` | Size of the search text | 15px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Escape closes Actions first. The next Escape clears the search, even at Instant speed.
- While the palette is open its keys hide the page's, so the menu's `shortcut` fires once, from the palette, and never reaches a page binding for the same key. A `shortcut` of `mod+k` keeps opening the action panel inside the palette; close with Escape instead.

- A `shortcut` on a command only shows its key chip. The key works outside the open palette only if you bind it with `RubyHotkeys` (see [hotkey](hotkey.md)).
- Recent picks live in the browser's localStorage under `storageKey`. They are per browser, not per account.
- `rubyCommandTrigger` takes the menu's template reference (`#menu`), so the trigger and the menu must be in the same template.
- To open the menu from code and still grow it from a button, pass the button: `menu.show(button)`. A second argument opens a nested page by its command's `id`. An id that is not a page opens the top level.
- `show()` and every page change clear the query, so `(queryChange)` fires with `''` then. Each open starts at the top level unless you pass a page.
- With `filter` off, the commands are listed as given, without nested search or ranking. Commands of one `group` still share a section, in the order their groups first appear.
- Recent picks are found by id in `commands`. With server results, a recent pick shows only while it is among them.

- Recent command IDs persist in local storage under `ru-command-recent`. Use a different `storageKey` per account or disable history with `[recents]="0"`.
