---
name: Sortable list
group: Disclosure and lists
classes: [RuSortableList, RuSortableItem]
selectors: [ru-sortable-list, ng-template[ruSortableItem]]
showcase: /data-sortable-list
summary: A list whose items the user reorders by dragging a grip or with the arrow keys, for priorities, queues and task order
layer: +1 (cards look), −1 tray (rows look), +1 float for the item being dragged
related: [list, selectable-list, virtual-list, accordion]
---

# Sortable list

A vertical list where each item has a grip; drag the grip or focus it and press the arrow, Home
and End keys to move the item, with the others sliding out of its way.

## Use it when / not when

- Use it for a list the user puts in their own order: task priority, a playlist, steps of a flow.
- A list the user only picks from: [selectable-list](selectable-list.md).
- Long lists of uniform rows that do not reorder: [virtual-list](virtual-list.md).
- Navigation rows: [list](list.md).
- Sections that expand, not reorder: [accordion](accordion.md).

## Quick start

```ts
import { RuSortableItem, RuSortableList } from '@reazndev/ruby-ui';
// imports: [RuSortableList, RuSortableItem]
```

```html
<ru-sortable-list [(items)]="tasks" [label]="taskName">
  <ng-template ruSortableItem let-task>
    <span class="row">{{ task.title }}<span class="due">{{ task.due }}</span></span>
  </ng-template>
</ru-sortable-list>
```

```ts
taskName = (task: Task) => task.title;
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-sortable-list` (RuSortableList) | `[(items)]: T[] = required`<br>`look: 'cards' \| 'rows' = 'cards'`<br>`label: (item: T) => string = (item) => String(item)` |
| `ng-template[ruSortableItem]` (RuSortableItem) | – |
<!-- api:end -->

## Options

| Look | Looks like | Use it for |
|---|---|---|
| `cards` (default) | Each item is a raised card with space between them | Tasks, steps and anything with a card-like row |
| `rows` | Flat rows in one recessed tray | A compact ordered list inside a panel |

Either way, the dragged item lifts to the top layer and springs into its slot.

## Patterns

```html
<!-- Reorder a playlist; the label names each grip for screen readers -->
<ru-sortable-list [(items)]="queue" [label]="songTitle">
  <ng-template ruSortableItem let-song>{{ song.title }}</ng-template>
</ru-sortable-list>

<!-- Tray rows inside a settings panel -->
<ru-sortable-list look="rows" [(items)]="steps" [label]="stepName">
  <ng-template ruSortableItem let-step let-i="index">{{ i + 1 }}. {{ step.name }}</ng-template>
</ru-sortable-list>

<!-- Empty state -->
<ru-sortable-list [(items)]="tasks" [label]="taskName">
  <ru-empty-state text="Add a task to start" />
  <ng-template ruSortableItem let-task>{{ task.title }}</ng-template>
</ru-sortable-list>
```

## Design advice

- Keep item content to one line with the key fact first (title), and a quiet value after it
  (due date, count).
- Use `cards` when each item is a real object; use `rows` when the list is a plain sequence.
- Say what the order means near the list ("Top is done first"). The order is the feature.
- Don't put inputs or buttons inside an item. Drag starts on the grip, and controls in the body
  compete with it.
- Keep the list to a size a person can reorder by eye; a long list needs filtering, not dragging.

## Accessibility and motion

- Each grip is a focusable button, labelled "Move" plus the `label` text, and described by a hint
  ("Drag, or press the arrow keys, Home or End to move.").
- Keyboard: Up and Down move the item one place, Home and End move it to the top or bottom. The
  focus stays on the moved item and the new position is announced.
- Escape cancels a pointer drag: the item returns to its place and "Move cancelled" is announced.
  Escape does nothing to keyboard moves.
- Drag is limited to the vertical axis and to the list's own box.
- Motion: the moved item lifts to the top layer; the others glide to their new places with a short
  blur. Instant jumps them straight to place.

## Gotchas

- `label` defaults to `String(item)`, which reads as "[object Object]" for objects. Always pass a
  `label` for object items.
- Use `[(items)]`. The list writes a new array on every move, so the parent must take it back.
- `track` uses item identity. Use the same object references across updates, or rows are rebuilt.
- The list draws the card (`cards` look) or the tray (`rows` look) itself; the item template only
  draws the content.
- With no items the list shows an `ru-empty-state`: yours if you project one, otherwise the default
  "Nothing to sort yet".
