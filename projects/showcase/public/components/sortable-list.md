---
name: Sortable list
group: Disclosure and lists
classes: [RubySortableList, RubySortableItem]
selectors: [ruby-sortable-list, ng-template[rubySortableItem]]
showcase: /sortable-list
summary: A list whose items the user reorders by dragging a grip or with the arrow keys, for priorities, queues and task order
layer: +1 (cards look), −1 tray (rows look), +1 float for the item being dragged
related: [list, listbox, virtual-list, accordion]
---

# Sortable list

## Example structure

```text
ruby-sortable-list
  span
    span
ruby-sortable-list
  span
    span
```

A vertical list where each item has a grip; drag the grip or focus it and press the arrow, Home
and End keys to move the item, with the others sliding out of its way. In the rows look, where the
whole row lights up on hover, a mouse can drag the row from anywhere.

## Use it when / not when

- Use it for a list the user puts in their own order: task priority, a playlist, steps of a flow.
- A list the user only picks from: [listbox](listbox.md).
- Long lists of uniform rows that do not reorder: [virtual-list](virtual-list.md).
- Navigation rows: [list](list.md).
- Sections that expand, not reorder: [accordion](accordion.md).

## Quick start

```ts
import { RubySortableListImports } from '@reazndev/ruby-ui/data';
// imports: [RubySortableListImports]
```

```html
<ruby-sortable-list [(items)]="tasks" [label]="taskName">
  <ng-template rubySortableItem let-task>
    <span class="row">{{ task.title }}<span class="due">{{ task.due }}</span></span>
  </ng-template>
</ruby-sortable-list>
```

```ts
interface Task { title: string; due: string }

// In the component
tasks: Task[] = [
  { title: 'Review designs', due: 'Today' },
  { title: 'Ship changes', due: 'Friday' },
];
taskName = (task: Task) => task.title;
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-sortable-list` (RubySortableList) | `[(items)]: T[] = required`<br>`(transfer): { item: T; from: number; to: number }`<br>`look: 'cards' \| 'rows' = 'cards'`<br>`label: (item: T) => string = (item) => String(item)` |
| `ng-template[rubySortableItem]` (RubySortableItem) | – |
<!-- api:end -->

## Options

Supply a `rubySortableItem` template whenever the list has items.

| Look | Looks like | Use it for |
|---|---|---|
| `cards` (default) | Each item is a raised card with space between them | Tasks, steps and anything with a card-like row |
| `rows` | Flat rows in one recessed tray | A compact ordered list inside a panel |

Either way, the dragged item lifts to the top layer and slides into its slot.

## Patterns

Additional imports for these examples

```ts
import { RubyEmptyState } from '@reazndev/ruby-ui/feedback';
// imports: [RubyEmptyState]
```

### Move items between columns

Import `CdkDropListGroup` from `@angular/cdk/drag-drop` and wrap lists of the same item type
in `cdkDropListGroup`. Each list needs its own writable `items` binding. The receiving list emits
`transfer` with `item`, `from` and `to` after both arrays change. The indices start at zero.
Arrow keys reorder within the current list.

```html
<div cdkDropListGroup>
  <ruby-sortable-list [(items)]="todo">
    <ng-template rubySortableItem let-task>{{ task.title }}</ng-template>
  </ruby-sortable-list>
  <ruby-sortable-list [(items)]="done" (transfer)="saveMove($event)">
    <ng-template rubySortableItem let-task>{{ task.title }}</ng-template>
  </ruby-sortable-list>
</div>
```


```html
<!-- Reorder a playlist; the label names each grip for screen readers -->
<ruby-sortable-list [(items)]="queue" [label]="songTitle">
  <ng-template rubySortableItem let-song>{{ song.title }}</ng-template>
</ruby-sortable-list>

<!-- Tray rows inside a settings panel -->
<ruby-sortable-list look="rows" [(items)]="steps" [label]="stepName">
  <ng-template rubySortableItem let-step let-i="index">{{ i + 1 }}. {{ step.name }}</ng-template>
</ruby-sortable-list>

<!-- Empty state -->
<ruby-sortable-list [(items)]="tasks" [label]="taskName">
  <ruby-empty-state text="Add a task to start" />
  <ng-template rubySortableItem let-task>{{ task.title }}</ng-template>
</ruby-sortable-list>
```

## Design advice

- Keep item content to one line with the key fact first (title), and a quiet value after it
  (due date, count).
- Use `cards` when each item is a real object; use `rows` when the list is a plain sequence.
- Say what the order means near the list ("Top is done first"). The order is the feature.
- Don't put inputs or buttons inside an item. Drag starts on the grip (and, in the rows look with a
  mouse, anywhere on the row), and controls in the body compete with it.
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

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-sortable-list-row-height` | Minimum item height, in every look | 48px, 42px (rows) |
| `--ruby-sortable-list-row-radius` | Item corner radius | 14px, 10px (rows) |
| `--ruby-sortable-list-gap` | Space between items | 8px, 2px (rows) |
| `--ruby-sortable-list-font-size` | Item text size, also while dragged | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `label` defaults to `String(item)`, which reads as "[object Object]" for objects. Always pass a
  `label` for object items.
- Use `[(items)]`. The list writes a new array on every move, so the parent must take it back.
- `track` uses item identity. Use the same object references across updates, or rows are rebuilt.
- The list draws the card (`cards` look) or the tray (`rows` look) itself; the item template only
  draws the content.
- With no items the list shows an `ruby-empty-state`: yours if you project one, otherwise the default
  "Nothing to sort yet".

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubySortableListImports } from '@reazndev/ruby-ui/data';

interface Task {
  title: string;
  due: string;
}

const TASKS: Task[] = [
  { title: 'Port the table', due: 'Today' },
  { title: 'Shape engine v2', due: 'Fri' },
  { title: 'Code block tabs', due: 'Mon' },
  { title: 'Review motion rules', due: 'Tue' },
  { title: 'Write the sortable list docs, with every keyboard shortcut spelled out', due: 'Wed' },
];

@Component({
  selector: 'app-example',
  imports: [RubySortableListImports],
  templateUrl: './example.html',
})
export class Example {
  protected readonly a = signal(TASKS.slice(0, 4));
  protected readonly b = signal(TASKS.slice(0, 4));
  protected readonly title = (t: Task): string => t.title;
}
```

```html
<ruby-sortable-list
  class="demo"
  [(items)]="a"
  [label]="title"
>
  <ng-template
    rubySortableItem
    let-t
    ><span class="row"
      >{{ t.title }}<span class="due">{{ t.due }}</span></span
    ></ng-template
  >
</ruby-sortable-list>

<ruby-sortable-list
  class="demo"
  look="rows"
  [(items)]="b"
  [label]="title"
>
  <ng-template
    rubySortableItem
    let-t
    ><span class="row"
      >{{ t.title }}<span class="due">{{ t.due }}</span></span
    ></ng-template
  >
</ruby-sortable-list>
```
