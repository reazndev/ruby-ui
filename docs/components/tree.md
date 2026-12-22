---
name: Tree
group: Disclosure and lists
classes: [RubyTree, RubyTreeNodeTemplate]
selectors: [ruby-tree, ng-template[rubyTreeNode]]
showcase: /tree
summary: Nested, expandable items such as files, folders and category hierarchies, navigated with the keyboard; reach for it when depth matters
layer: none
related: [list, accordion, listbox, table]
---

# Tree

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
import { RubyTree } from '@reazndev/ruby-ui/tree';
import { RubyTreeNode } from '@reazndev/ruby-ui/data';
import { rubyFileText } from '@reazndev/ruby-ui/icons';
// imports: [RubyTree]

protected readonly files: RubyTreeNode[] = [
  { label: 'src', open: true, children: [
    { label: 'app.ts', meta: '2 KB' },
    { label: 'README.md', icon: rubyFileText },
  ] },
];
protected readonly file = signal<RubyTreeNode | null>(null);
```

```html
<ruby-tree [nodes]="files" [(selected)]="file" aria-label="Files" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-tree` (RubyTree) | `nodeKey: (node: RubyTreeNode) => unknown = (node) => node`<br>`nodes: readonly RubyTreeNode[] = required`<br>`aria-label: string = ''`<br>`selection: 'single' \| 'multiple' \| 'none' = 'single'`<br>`[(selected)]: RubyTreeNode \| null = null`<br>`[(selectedNodes)]: readonly RubyTreeNode[] = []`<br>`expandOnSelect: boolean = true`<br>`expandedKeys: readonly unknown[] \| undefined = undefined`<br>`(expandedKeysChange): unknown[]`<br>`(nodeExpand): RubyTreeNode` |
| `ng-template[rubyTreeNode]` (RubyTreeNodeTemplate) | – |
<!-- api:end -->

## Options

The tree has one look. The node data sets each row:

| Field | Effect |
|---|---|
| `label` | The row text (required) |
| `children` | Makes the node a folder: it shows a folder icon and an expand chevron |
| `icon` | Leaf icon. Defaults to a file icon. Folders always show folder or open-folder icons |
| `meta` | A quiet trailing value, such as a size |
| `open` | Sets expansion when new node data arrives. Ignored while `expandedKeys` is set |
| `hasChildren` | Makes the node a folder before its children are loaded |
| `loading` | Shows a spinner in place of the chevron while children load |
| `disabled` | The row can't be focused, selected, opened or closed |

| Input | Effect |
|---|---|
| `selection` | `single` (default) keeps one node in `selected`. `multiple` adds or removes each picked node in `selectedNodes`. `none` selects nothing |
| `expandOnSelect` | On by default: picking a folder also opens or closes it. Off, folders open from the chevron and the arrow keys only |
| `expandedKeys` | The open folders, by `nodeKey`. While set, it decides expansion. Bind it two-way |
| `(nodeExpand)` | The user opened a folder. Load its children here |

To draw your own row content, add an `ng-template rubyTreeNode`. It replaces the icon, label and
meta; the chevron, indent guide, keyboard and selection stay. The context is typed
`RubyTreeNodeContext`: the node as `let-node`, plus `open` and `selected`.

## Patterns

The custom row example needs these imports:

```ts
import { RubyStatusDot } from '@reazndev/ruby-ui/status-dot';
import { RubyTree, RubyTreeNodeTemplate } from '@reazndev/ruby-ui/tree';
// imports: [RubyTree, RubyTreeNodeTemplate, RubyStatusDot]
```

```html
<!-- Preselect a node: the same object reference from the nodes array -->
<ruby-tree [nodes]="files" [(selected)]="current" aria-label="Project files" />

<!-- React to the selection; folders also open and close when picked -->
<ruby-tree [nodes]="files" (selectedChange)="open($event)" aria-label="Files" />

<!-- Children on demand: load them when the user opens the folder -->
<ruby-tree [nodes]="nodes()" [nodeKey]="byPath" (nodeExpand)="load($event)" aria-label="Files" />

<!-- Open folders kept in app state, such as the URL -->
<ruby-tree [nodes]="files" [nodeKey]="byPath" [(expandedKeys)]="openPaths" aria-label="Files" />

<!-- Pick several files; folders open from the chevron without being picked -->
<ruby-tree
  [nodes]="files"
  selection="multiple"
  [expandOnSelect]="false"
  [(selectedNodes)]="picked"
  aria-label="Files to share"
/>

<!-- Custom row content: a status dot after the label -->
<ruby-tree [nodes]="files" aria-label="Changed files">
  <ng-template rubyTreeNode let-node let-selected="selected">
    <span class="ruby-tree-label">{{ node.label }}</span>
    <ruby-status-dot [status]="selected ? 'info' : 'neutral'" />
  </ng-template>
</ruby-tree>
```

For children on demand, give the folder `hasChildren: true` and no `children`. In `load`, pass new
node data with `loading: true` on that folder, then again with its `children` once they arrive.
`byPath` returns a stable key such as `node.path`, so the folder stays open when its node object is
replaced. The group opens with its usual animation when the children arrive. `nodeExpand` fires
only for the user's own opens, not for `open` or `expandedKeys`.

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
- With a `rubyTreeNode` template, each row takes `node.label` as its accessible name and as its
  typeahead text, whatever the template shows.
- Selecting a folder also toggles it, so a click on a folder both selects and expands. With
  `expandOnSelect` off, a click on the chevron toggles the folder and a click elsewhere picks it.
- `selection="multiple"` sets `aria-multiselectable` on the tree, and `aria-selected` on every
  row. Enter and Space add or remove the focused row. A single selected row gets
  `aria-selected="true"`.
- Disabled rows get `aria-disabled` and the arrow keys skip them. A loading folder gets
  `aria-busy`.
- Motion: opening animates the height at the [global speed](../terms.md#speed-and-instant), and an indent guide runs down each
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
- `expandedKeys` holds `nodeKey` values. With the default `nodeKey` those are the node objects, so
  pass a `nodeKey` when you store keys outside the tree.
- With `selection="multiple"` the tree leaves `selected` alone; read `selectedNodes`.
