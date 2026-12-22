---
name: Project grid
group: Page blocks
classes: [RubyProjectGrid, RubyProjectBody, RubyProjectCover, RubyProjectTitle, RubyProjectMeta]
selectors: [ruby-project-grid, ng-template[rubyProjectBody], ng-template[rubyProjectCover], ng-template[rubyProjectTitle], ng-template[rubyProjectMeta]]
showcase: /project-grid
summary: A portfolio work section with tag filters and project cards that open into a morphing dialog; reach for it for a case-study or work index on a landing page
layer: −1 cards; the open dialog is +1
related: [block-frame, stack-cluster-grid, morphing-dialog, expand-gallery]
---

# Project grid

A work section built from library parts: tag filters, then the projects as an expand gallery or
a grid of cards. Each project opens into a [morphing dialog](morphing-dialog.md) that grows out of
its card. The dialog folds back into the card faster on close.

## Use it when / not when

- A portfolio or case-study index on a landing page: covers, titles, tags and a link.
- Not for a catalogue with prices and stock, or a dense data index: use a [table](table.md).
- For feature cards with live demos, lay out the cards in a [grid](stack-cluster-grid.md).

## Quick start

```ts
import { RubyProjectGrid } from '@reazndev/ruby-ui/project-grid';
import { RubyProject } from '@reazndev/ruby-ui/blocks';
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
| `ruby-project-grid` (RubyProjectGrid) | `projects: readonly RubyProject[] = required`<br>`look: 'gallery' \| 'covers' \| 'index' = 'gallery'`<br>`cardWidth: string = –`<br>`filters: boolean = true`<br>`linkLabel: string = 'Open project'`<br>`[(picked)]: string[] = []`<br>`filterWith: RubyProjectFilter = anyPickedTag`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'` |
| `ng-template[rubyProjectBody]` (RubyProjectBody) | – |
| `ng-template[rubyProjectCover]` (RubyProjectCover) | – |
| `ng-template[rubyProjectTitle]` (RubyProjectTitle) | – |
| `ng-template[rubyProjectMeta]` (RubyProjectMeta) | – |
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
- `filterWith`: a function `(project, picked) => boolean` that decides which projects show while a
  tag is picked. By default a project needs any one of the picked tags. Pass
  `(p, picked) => picked.every((t) => p.tags.includes(t))` to require all of them.
- `linkLabel`: text of the link button in the dialog.

## Custom content

Four templates replace parts of each project. Each gets the project as `let-project`
(`RubyProjectContext`). Use any of them alone; the parts you leave out keep their default.

| Template | Replaces | Shown |
| --- | --- | --- |
| `ng-template rubyProjectCover` | The `cover` image | On the card and in the open dialog |
| `ng-template rubyProjectTitle` | The `title` text | On the card and as the dialog heading |
| `ng-template rubyProjectMeta` | The `meta` line | On the card and in the open dialog |
| `ng-template rubyProjectBody` | The text, tags and link | In the open dialog, under the title and meta |

- The cover, title and meta are stamped twice, once on the card and once in the dialog, and travel
  between them like the defaults. Keep both copies the same so the morph lines up.
- The cover fills the cover box and is cropped like the image (`object-fit: cover` on its child).
  It is decorative and hidden from screen readers.
- The title and meta sit inside the card button and the dialog heading. Give them text and inline
  elements only, never links or buttons. The title is the card's accessible name and labels the
  dialog.
- The body sits in the dialog, outside the card button, so it may hold links and buttons. The
  dialog keeps its close button and focus handling.
- In the `gallery` look the strip shows `cover` and `title` as before; the templates apply to the
  card below it.

```ts
import { RubyProjectBody } from '@reazndev/ruby-ui/project-body';
import { RubyProjectCover } from '@reazndev/ruby-ui/project-cover';
import { RubyProjectGrid } from '@reazndev/ruby-ui/project-grid';
import { RubyProjectMeta } from '@reazndev/ruby-ui/project-meta';
import { RubyProjectTitle } from '@reazndev/ruby-ui/project-title';
// imports: [RubyProjectGrid, RubyProjectCover, RubyProjectTitle, RubyProjectMeta, RubyProjectBody]
```

```html
<ruby-project-grid [projects]="work" look="covers">
  <ng-template rubyProjectCover let-project>
    <video [src]="project.cover" muted autoplay loop playsinline></video>
  </ng-template>
  <ng-template rubyProjectTitle let-project>{{ project.title }}</ng-template>
  <ng-template rubyProjectMeta let-project>{{ project.tags.join(' · ') }}</ng-template>
  <ng-template rubyProjectBody let-project>
    <app-case-study [project]="project" />
  </ng-template>
</ruby-project-grid>
```

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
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
  that come back scale in. What follows the grid slides along as its height changes. Cards tilt under the pointer in `covers`. In the gallery, the current
  card slides in from the side of the strip you picked. All scale with the [global speed](../terms.md#speed-and-instant); at
  Instant the change is immediate.

## Gotchas

- `projects` is required. With an empty list the block heading still renders and no projects show,
  so add your own empty state.
- The dialog's `text` and `href` are only shown in the dialog, not on the card.
- A picked filter that matches no project shows an empty grid, not "no results". Add an empty
  state yourself if that can happen.
- The gallery restarts at the first project whenever the filter changes.
