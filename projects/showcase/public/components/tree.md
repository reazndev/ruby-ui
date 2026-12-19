---
name: Tree
group: Disclosure and lists
classes: [RubyTree]
selectors: [ruby-tree]
showcase: /tree
summary: Nested, expandable items such as files, folders and category hierarchies, navigated with the keyboard; reach for it when depth matters
layer: none
related: [list, accordion, listbox, table]
---

# Tree

## Example structure

```text
ruby-tree
```

A nested list of expandable nodes on the CDK tree, with folder icons, indent guides and one
selected node.

## Use it when / not when

- Use it for hierarchy the user browses: a project's files, a category tree, a document outline.
- One level of titled sections that expand in place: [accordion](accordion.md).
- A flat list of rows that navigate: [list](list.md).
- A flat list the user picks several rows from: [listbox](listbox.md).
- Hierarchy shown as columns with sorting: [table](table.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyTree, RubyTreeNode } from '@reazndev/ruby-ui/data';
import { rubyFileText } from '@reazndev/ruby-ui/icons';
// imports: [RubyTree]
```

```html
<ruby-tree [nodes]="files" [(selected)]="file" aria-label="Files" />
```

```ts
files: RubyTreeNode[] = [
  { label: 'src', open: true, children: [
    { label: 'app.ts', meta: '2 KB' },
    { label: 'README.md', icon: rubyFileText },
  ] },
];
file = signal<RubyTreeNode | null>(null);
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-tree` | `nodeKey: (node: RubyTreeNode) => unknown = (node) => node`<br>`nodes: readonly RubyTreeNode[] = required`<br>`aria-label: string = ''`<br>`[(selected)]: RubyTreeNode \| null = null` |
<!-- api:end -->

## Options

The tree has one look. The node data sets each row:

| Field | Effect |
|---|---|
| `label` | The row text (required) |
| `children` | Makes the node a folder: it shows a folder icon and an expand chevron |
| `icon` | Leaf icon. Defaults to a file icon. Folders always show folder or open-folder icons |
| `meta` | A quiet trailing value, such as a size |
| `open` | Sets expansion when new node data arrives |

## Patterns

```html
<!-- Preselect a node: the same object reference from the nodes array -->
<ruby-tree [nodes]="files" [(selected)]="current" aria-label="Project files" />

<!-- React to the selection; folders also open and close when picked -->
<ruby-tree [nodes]="files" (selectedChange)="open($event)" aria-label="Files" />
```

## Design advice

- Keep the depth shallow. Deep trees get hard to follow; flatten the data or use a table.
- Use `meta` for a size or count, not a second line of text. Rows stay single-line.
- Give leaves meaningful icons (`icon`) and let folders keep the default folder icons, so files and
  folders read differently at a glance.
- Start with the path to the current item open (`open: true` on its ancestors), not the whole tree.

## Accessibility and motion

- The CDK tree handles the keyboard: arrows move, Right and Left open and close, Enter selects and
  typeahead jumps to a label. Nothing to add.
- Pass `aria-label` so the tree has a name; it is an input and is applied to the inner tree.
- Selecting a folder also toggles it, so a click on a folder both selects and expands.
- Motion: opening animates the height at the global speed, and an indent guide runs down each
  open folder. Instant drops both. Rows push in a little when pressed, and long labels fade out at
  the edge instead of ending in "…".

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-tree-row-height` | Row height | 32px; 40px on touch screens |
| `--ruby-tree-row-radius` | Row corner radius | 8px |
| `--ruby-tree-font-size` | Label size | 13px |

On touch screens rows stay at least 40px tall. Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Selection uses object identity by default. Pass a `nodeKey` function that returns a unique, stable key when replacing nodes after a fetch. Supply updated `open` values with the new data to expand or collapse folders.
- Folder icons follow the open state automatically; don't pass `icon` on folders expecting it to
  replace them.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyTree, type RubyTreeNode } from '@reazndev/ruby-ui/data';
import { rubyCode, rubyFileText, rubyImage } from '@reazndev/ruby-ui/icons';

const FILES: RubyTreeNode[] = [
  {
    label: 'projects',
    open: true,
    children: [
      {
        label: 'ui',
        open: true,
        children: [
          { label: 'public-api.ts', icon: rubyCode, meta: '2 KB' },
          {
            label: 'lib',
            open: true,
            children: [
              { label: 'table.ts', icon: rubyCode, meta: '6 KB' },
              { label: 'tree.ts', icon: rubyCode, meta: '4 KB' },
              { label: 'code.scss', icon: rubyCode, meta: '5 KB' },
            ],
          },
          {
            label: 'styles',
            children: [
              { label: 'tokens.scss', icon: rubyCode },
              { label: 'theme.scss', icon: rubyCode },
            ],
          },
        ],
      },
      {
        label: 'showcase',
        children: [
          { label: 'main.ts', icon: rubyCode },
          { label: 'logo.png', icon: rubyImage },
        ],
      },
    ],
  },
  {
    label: 'docs',
    children: [
      { label: 'design.md', icon: rubyFileText },
      { label: 'motion.md', icon: rubyFileText },
    ],
  },
  { label: 'README.md', icon: rubyFileText, meta: '1 KB' },
];

@Component({
  selector: 'app-example',
  imports: [RubyTree],
  templateUrl: './example.html',
})
export class Example {
  protected readonly files = FILES;
  protected readonly a = signal<RubyTreeNode | null>(
    FILES[0].children![0].children![1].children![0],
  );
}
```

```html
<ruby-tree
  class="demo"
  [nodes]="files"
  [(selected)]="a"
  aria-label="Files" />
```
