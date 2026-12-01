---
name: Message
group: AI
classes: [RuMessage, RuMessageActions, RuMessageButtons]
selectors: [ru-message, ru-message-actions, ru-message-buttons]
showcase: /ex-inbox
summary: TODO one line, what it is and when to reach for it
layer: TODO
related: []
---

# Message

TODO one sentence.

## Use it when / not when

## Quick start

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-message` (RuMessage) | `from: 'user' \| 'assistant' = 'assistant'`<br>`streaming: boolean = false` |
| `ru-message-actions` (RuMessageActions) | `look: 'tray' \| 'quiet' = 'tray'`<br>`actions: readonly RuMessageAction[] = ['copy', 'retry', 'rate']`<br>`text: string = ''`<br>`[(rating)]: 'up' \| 'down' \| null = null`<br>`(retry): void`<br>`(edit): void` |
| `ru-message-buttons` (RuMessageButtons) | – |
<!-- api:end -->

## Options

## Patterns

## Design advice

## Accessibility and motion

## Gotchas
