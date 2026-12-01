---
name: Command menu
group: Page-level patterns
classes: [RuCommandMenu, RuCommandTrigger, RuCommandOption]
selectors: [ru-command-menu, [ruCommandTrigger], [ruCommandOption]]
showcase: /pat-command-menu
summary: TODO one line, what it is and when to reach for it
layer: TODO
related: []
---

# Command menu

TODO one sentence.

## Use it when / not when

## Quick start

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-command-menu` as ruCommandMenu (RuCommandMenu) | `commands: readonly RuCommand[] = required`<br>`placeholder: string = 'Search'`<br>`shortcut: string = ''`<br>`recents: number = 4`<br>`storageKey: string = 'ru-command-recent'`<br>`(ran): RuCommand` |
| `[ruCommandTrigger]` (RuCommandTrigger) | `ruCommandTrigger: RuCommandMenu = required` |
| `[ruCommandOption]` (RuCommandOption) | `ruCommandOption: RuCommandHit = required` |
<!-- api:end -->

## Options

## Patterns

## Design advice

## Accessibility and motion

## Gotchas
