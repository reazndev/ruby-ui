---
name: Command menu
group: Page-level patterns
classes: [RubyCommandMenu, RubyCommandTrigger, RubyCommandOption]
selectors: [ruby-command-menu, [rubyCommandTrigger], [rubyCommandOption]]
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
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubySearch } from '@reazndev/ruby-ui/icons';
import { RubyCommand, RubyCommandMenuImports } from '@reazndev/ruby-ui/patterns';
// imports: [RubyCommandMenuImports, RubyButtonImports]

protected readonly rubySearch = rubySearch;
readonly commands: RubyCommand[] = [
  { id: 'new', label: 'New issue', group: 'Create', shortcut: 'mod+shift+n', run: () => this.newIssue() },
  { id: 'go', label: 'Go to', group: 'Navigate', children: [{ id: 'inbox', label: 'Inbox', run: () => this.go('/inbox') }] },
];
```

```html
<ruby-command-menu #menu [commands]="commands" shortcut="mod+k" />
<button rubyButton [icon]="rubySearch" [rubyCommandTrigger]="menu">Search</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-command-menu` as rubyCommandMenu (RubyCommandMenu) | `commands: readonly RubyCommand[] = required`<br>`placeholder: string = 'Search'`<br>`shortcut: string = ''`<br>`recents: number = 4`<br>`storageKey: string = 'ru-command-recent'`<br>`(ran): RubyCommand` |
| `[rubyCommandTrigger]` (RubyCommandTrigger) | `rubyCommandTrigger: RubyCommandMenu = required` |
| `[rubyCommandOption]` (RubyCommandOption) | `rubyCommandOption: RubyCommandHit = required` |
<!-- api:end -->

## Options

| Input | Meaning |
|---|---|
| `commands` (required) | The tree of `RubyCommand`s: `id`, `label`, `group`, `keywords`, `shortcut`, `hint`, `children`, `actions`, `run` |
| `placeholder` | Search placeholder. Default "Search" |
| `shortcut` | Opens the palette. Leave empty to disable the shortcut. |
| `recents` | How many recent picks show above the list. Default 4; 0 turns them off |
| `storageKey` | localStorage key for recent picks. Default `ru-command-recent` |
| `(ran)` | Emits every command that ran, primary or secondary |

A command's `hint` is short text on the right ("Page", a count). Its `shortcut` shows as a key chip.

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

- A `shortcut` on a command only shows its key chip. The key works outside the open palette only if you bind it with `RubyHotkeys` (see [hotkey](hotkey.md)).
- Recent picks live in the browser's localStorage under `storageKey`. They are per browser, not per account.
- `rubyCommandTrigger` takes the menu's template reference (`#menu`), so the trigger and the menu must be in the same template.
- To open the menu from code and still grow it from a button, pass the button: `menu.show(button)`.

- Recent command IDs persist in local storage under `ru-command-recent`. Use a different `storageKey` per account or disable history with `[recents]="0"`.
