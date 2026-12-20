---
name: Project grid
group: Page blocks
classes: [RubyProjectGrid]
selectors: [ruby-project-grid]
showcase: /project-grid
summary: A portfolio work section with tag filters and project cards that open into a morphing dialog; reach for it for a case-study or work index on a landing page
layer: −1 cards; the open dialog is +1
related: [block-frame, stack-cluster-grid, morphing-dialog, expand-gallery]
---

# Project grid

## Example structure

```text
ruby-project-grid
```

A work section built from library parts: tag filters, then the projects as an expand gallery or
a grid of cards. Each project opens into a [morphing dialog](morphing-dialog.md) that grows out of
its card. The dialog folds back into the card faster on close.

## Use it when / not when

- A portfolio or case-study index on a landing page: covers, titles, tags and a link.
- Not for a catalogue with prices and stock, or a dense data index: use a [table](table.md).
- For feature cards with live demos, lay out the cards in a [grid](stack-cluster-grid.md).

## Quick start

```ts
import { RubyProjectGrid, RubyProject } from '@reazndev/ruby-ui/blocks';
// imports: [RubyProjectGrid]

projects: RubyProject[] = [
  { title: 'Ruby Labs', meta: 'Brand · 2026', cover: '/covers/ruby.jpg', tags: ['Brand', 'Web'],
    text: 'A brand system for a lab.', href: '/work/ruby-labs' },
];
```

```html
<ruby-project-grid heading="Selected work" [projects]="projects" look="covers" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-project-grid` | `projects: readonly RubyProject[] = required`<br>`look: 'gallery' \| 'covers' \| 'index' = 'gallery'`<br>`cardWidth: string = –`<br>`filters: boolean = true`<br>`linkLabel: string = 'Open project'`<br>`[(picked)]: string[] = []`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'` |
<!-- api:end -->

`RubyProject` fields: `title`, `meta` (one short line: role and year), `cover` (image URL), `tags`,
`text` (optional, shown once open), `href` (optional, adds the link button in the dialog).

## Options

| `look` | Shows | Use it for |
| --- | --- | --- |
| `gallery` (default) | A wide expand gallery of covers; the picked project's card sits below it | Few projects (3 to 6) with strong covers |
| `covers` | A grid of cover cards that tilt toward the pointer under a soft spotlight | Visual portfolios |
| `index` | A grid of rows: thumbnail beside title and meta | Long lists of work, text-led portfolios |

- `cardWidth`: smallest card width in `covers` (260px) and `index` (300px); columns fill the row.
- `filters`: show the tag filter chips (default on). They appear only when there is more than one tag.
- `[(picked)]`: the picked tags. Empty shows every project; picked tags keep projects with any of
  them.
- `linkLabel`: text of the link button in the dialog.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
// imports: [RubyButtonImports]
```

```html
<!-- Index of work, no filters, custom link label -->
<ruby-project-grid look="index" [filters]="false" linkLabel="Read case study" [projects]="work" />

<!-- Controlled filter -->
<ruby-project-grid look="covers" [projects]="work" [(picked)]="tags" />

<!-- Aligned with a block heading action -->
<ruby-project-grid eyebrow="Work" heading="Selected projects" align="start" [projects]="projects" look="covers">
  <a rubyBlockHead rubyButton variant="ghost" href="/work">All projects</a>
</ruby-project-grid>
```

## Design advice

- Give every project a cover of the same aspect ratio so the grid stays even.
- Write `meta` as a short role and year. Put the real description in `text`.
- Keep tags to a few per project and a few distinct tags overall; the filter row grows with them.
- Use `gallery` only for a handful of projects; long lists belong in `covers` or `index`.

## Accessibility and motion

- The grid is a `list` with `listitem` cards; each card is a dialog trigger with its title as the
  name.
- Filters form a toggle group. Each tag is a toggle button. After a resize, filtered cards fade out at their new grid positions.
- Inside the dialog, focus is trapped and returns to the card on close (see
  [morphing-dialog](morphing-dialog.md)).
- Motion: cards stagger in on first view (60 ms apart at ×1). When the filter changes, the
  filtered-out cards fade out where they were while the rest glide to their new places, and cards
  that come back scale in. Cards tilt under the pointer in `covers`. In the gallery, the current
  card slides in from the side of the strip you picked. All scale with the global speed; at
  Instant the change is immediate.

## Gotchas

- `projects` is required and must not be empty; with no projects the grid renders nothing.
- The dialog's `text` and `href` are only shown in the dialog, not on the card.
- A picked filter that matches no project shows an empty grid, not "no results". Add an empty
  state yourself if that can happen.
- The gallery restarts at the first project whenever the filter changes.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyProjectGrid, type RubyProject } from '@reazndev/ruby-ui/blocks';

const PROJECTS: readonly RubyProject[] = [
  {
    title: 'Fogline',
    meta: 'Pixel study · 2026',
    cover: 'media/wide-1.jpg',
    tags: ['Motion', 'Web'],
    text: 'A dithered ridge in fog that reacts to scroll. Built to test the pixel renderer at full screen.',
    href: '#',
  },
  {
    title: 'Ruby line',
    meta: 'Brand · 2026',
    cover: 'sig/cover-8.jpg',
    tags: ['Brand'],
    text: 'One stroke, one colour: the identity behind this library.',
    href: '#',
  },
  {
    title: 'Trailhead',
    meta: 'Product site · 2025',
    cover: 'media/hills-after.jpg',
    tags: ['Web'],
    text: 'A launch page for a hiking app, with a valley that parallaxes under the pointer.',
    href: '#',
  },
  {
    title: 'Rings',
    meta: 'iOS app · 2025',
    cover: 'sig/cover-6.jpg',
    tags: ['App', 'Motion'],
    text: 'A habit tracker whose rings fill as you make progress.',
    href: '#',
  },
  {
    title: 'Cloud sea',
    meta: 'Photo series · 2025',
    cover: 'sig/cover-5.jpg',
    tags: ['Motion'],
    text: 'A slow reveal of a sunset over the clouds.',
    href: '#',
  },
  {
    title: 'Sunset disc',
    meta: 'Album art · 2024',
    cover: 'sig/cover-3.jpg',
    tags: ['Brand'],
    text: 'Cover art and a matching visualiser.',
    href: '#',
  },
];

@Component({
  selector: 'app-example',
  imports: [RubyProjectGrid],
  templateUrl: './example.html',
})
export class Example {
  protected readonly projects = PROJECTS;
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<ruby-project-grid
  class="wide"
  heading="Selected work"
  [projects]="projects"
/>
```
