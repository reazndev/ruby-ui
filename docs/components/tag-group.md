---
name: Tag group
group: Data display
classes: [RuTagGroup]
selectors: [ru-tag-group]
showcase: /disp-tag-group
summary: A wrapping set of tags to filter by, pick from or remove, with one tab stop; picked neighbours fuse
layer: −1 tags, picked +1
related: [chip, tag-input, toggle-group, multi-select]
---

# Tag group

A wrapping set of tags with one tab stop. Tags are sunken −1 pills; picked tags rise to +1 and
picked neighbours fuse into one pill with concave joins (`ru-fuse`) across the gap. Tags scale in,
play out and the rest glide over.

## Use it when / not when

- Quick filters above a list (`selection="multiple"`).
- Picking one of a few short options shown all at once (`selection="single"`), such as a size.
- Showing labels the user can remove (`removable`).
- Typing new tags: [tag input](tag-input.md). A few options in a tight row: [toggle group](toggle-group.md).

## Quick start

```ts
import { RuTagGroup } from '@reazndev/ruby-ui';
// imports: [RuTagGroup]
```

```html
<ru-tag-group [tags]="filters" selection="multiple" [(selected)]="active" aria-label="Filter" />
<ru-tag-group [(tags)]="labels" removable aria-label="Labels" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-tag-group` | `[(tags)]: readonly (T \| RuTag<T>)[] = []`<br>`selection: 'none' \| 'single' \| 'multiple' = 'none'`<br>`[(selected)]: readonly T[] = []`<br>`removable: boolean = false`<br>`disabled: boolean = false`<br>`removeLabel: string = 'Remove'`<br>`(removed): T` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `tags` | strings or `RuTag` (`value`, `label`, `icon`, `tone` dot, `disabled`) | The tags; with `removable` the group drops removed ones itself |
| `selection` | `none` (default), `single`, `multiple` | Whether tags can be picked |
| `[(selected)]` | values | The picked values |
| `removable` | boolean | Remove buttons, and Delete / Backspace on the focused tag |
| `removeLabel` | string ("Remove") | Start of each remove button's label |
| `disabled` | boolean | The whole group |

Output: `removed` (after the tag played out).

## Design advice

- Short labels, one or two words. Order filters by how often they are used.
- In `multiple`, the check slot opens on the picked tag, so the label slides instead of jumping.
- Don't mix removable and selectable meanings in one group.

## Accessibility and motion

- `listbox` with `option`s when tags can be picked (`aria-multiselectable` for multiple), `list`
  otherwise. One tab stop; ← / → move (ng-primitives roving focus), Space or Enter picks,
  Delete or Backspace removes and keeps focus on a neighbour. Removals are announced.
- Motion: picked runs fuse and split on the spring; new tags scale in, removed ones fold away while
  the rest glide (layout transition).

## Gotchas

- Values must be unique; they are the tags' identity.
- Tags that are already there when the group first renders don't scale in, so the fused pills
  measure full-size tags.
