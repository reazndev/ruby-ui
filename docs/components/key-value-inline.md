---
name: Key-value inline
group: Data display
classes: [RubyMeta, RubyMetaItem]
selectors: [ruby-meta, [rubyMetaItem]]
showcase: /disp-meta
summary: A row of inline metadata with each item led by an optional icon, such as a time, a branch and an author; reach for it under a title or in a list row
layer: none
related: [relative-time, timeline, description-list]
---

# Key-value inline

A wrapping row of short metadata items, each led by an optional icon and separated by space.

## Use it when / not when

- Use it for a few short facts about one thing: "Updated 2h ago · main · Deniz".
- Many labelled pairs, or pairs that must line up: [description-list](description-list.md).
- A dated event history: [timeline](timeline.md).
- A count or a single number with a trend: [stat](stat.md) or [sparkline](sparkline.md).

## Quick start

```ts
import { RubyMetaImports, RubyRelativeTimePipe, rubyClock, rubyGitBranch } from '@reazndev/ruby-ui';
// imports: [RubyMetaImports, RubyRelativeTimePipe]
```

```html
<ruby-meta>
  <span rubyMetaItem [icon]="rubyClock">{{ updated | rubyRelativeTime }}</span>
  <span rubyMetaItem [icon]="rubyGitBranch">main</span>
</ruby-meta>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-meta` (RubyMeta) | – |
| `[rubyMetaItem]` (RubyMetaItem) | `icon: RubyIconData = –` |
<!-- api:end -->

## Options

There is one look. Each item chooses its own lead:

- With `[icon]`, the item starts with a 14px icon in the tertiary text color (`--fg-3`).
- Without `icon`, the item is plain text, spaced like the others.

## Patterns

```html
<!-- Under a title, in a card or list row -->
<div class="row">
  <span class="title">Ship the notch card</span>
  <ruby-meta>
    <span rubyMetaItem [icon]="rubyClock">{{ updated | rubyRelativeTime }}</span>
    <span rubyMetaItem [icon]="rubyGitBranch">main</span>
    <span rubyMetaItem [icon]="rubyUser">Deniz</span>
  </ruby-meta>
</div>

<!-- Plain text items, no icons -->
<ruby-meta>
  <span rubyMetaItem>Draft</span>
  <span rubyMetaItem>3 comments</span>
</ruby-meta>
```

## Design advice

- Do keep it to two to four items. Past that, use a [description-list](description-list.md).
- Do put the most useful fact first. On narrow screens the items wrap as a group.
- Don't use the icon as the only label. The icon is decoration; the text must say what it is.
- Don't color the items. They use the secondary text color; a status belongs in a badge.

## Accessibility and motion

- Items are plain text in document order, so a screen reader reads them left to right, top to bottom.
- Icons add no meaning on their own. Write the words ("main", "Updated"), not only the glyph.
- Motion: none. The row is static; the time text changes only when the pipe re-renders.

## Gotchas

- Every item must be an element with `rubyMetaItem`. A bare text node gets no icon and no spacing.
- `ruby-meta` has no inputs; the icon is set per item on `[rubyMetaItem]`.
- Items do not truncate. Long text runs past the edge; shorten it or cut it yourself before it reaches
  the row.
- Pipe times through `rubyRelativeTime` ([relative-time](relative-time.md)); a raw date prints as a full timestamp.
