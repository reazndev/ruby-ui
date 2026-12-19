---
name: Table of contents
group: Navigation
classes: [RubyToc]
selectors: [ruby-toc]
showcase: /table-of-contents
summary: In-page section links that follow the scroll and mark the section the reader is in; reach for it on long articles and docs pages
layer: "−1 (rail), ruby thumb or ruby fill on the rail"
related: [sidebar, breadcrumbs, tabs]
---

# Table of contents

## Example structure

```text
div
  ruby-toc
  article
    section
      h3
      p
      p
```

Section links for one page that track the scroll: the section being read is marked, and a ruby thumb
slides along a rail to it. The progress look fills the rail from the top down to it instead. Clicking a
link scrolls to its heading.

## Use it when / not when

- A long article, guide or docs page with headings the reader moves between.
- A short page with one or two headings: skip it.
- Navigation between pages of an app: [sidebar](sidebar.md).
- Where the reader is in a hierarchy of pages: [breadcrumbs](breadcrumbs.md).
- Switching between separate views on one page: [tabs](tabs.md).

## Quick start

```ts
import { RubyToc, RubyTocItem } from '@reazndev/ruby-ui/navigation';
// imports: [RubyToc]

readonly sections: RubyTocItem[] = [
  { id: 'intro', label: 'Introduction' },
  { id: 'paint', label: 'Paint', level: 2 },
];
```

```html
<div class="doc">
  <ruby-toc [items]="sections" />
  <article>
    <h2 id="intro">Introduction</h2>
    …
    <h3 id="paint">Paint</h3>
    …
  </article>
</div>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-toc` | `items: readonly RubyTocItem[] = required`<br>`scrollRoot: HTMLElement \| null = null`<br>`label: string = 'On this page'`<br>`look: 'thumb' \| 'progress' = 'thumb'` |
<!-- api:end -->

## Options

- `items`: one entry per heading, with `id` (the heading's `id` in the page), `label` and `level`
  (1 for a section, 2 for a subsection; subsections are indented and set smaller).
- `scrollRoot`: the element that scrolls, when the article scrolls inside its own container. Leave it
  empty to follow the sidebar's main panel while it scrolls around the TOC, or the window otherwise.
- `label` (default `On this page`): names the navigation landmark.
- `look` (default `thumb`): `thumb` slides a ruby thumb to the current link. `progress` fills the rail
  in ruby from the top to the end of the current link, with a dot at the end of the fill. The rail
  bends in around subsections and the fill follows the bend. Links already read and the current one
  turn `--fg`; links below stay muted.

## Patterns

```html
<!-- Article in its own scroll container: pass the container -->
<div class="doc">
  <ruby-toc [items]="sections" [scrollRoot]="article" />
  <article #article>…</article>
</div>

<!-- Reading progress in a docs margin: the fill shows how far the reader got -->
<ruby-toc look="progress" [items]="sections" />

<!-- Subsections shown or hidden with a switch: derive the list once -->
<ruby-toc [items]="shown()" [scrollRoot]="article" />

// shown = computed(() => (this.nested() ? this.sections : this.sections.filter((s) => s.level !== 2)))
```

## Design advice

- Keep the list to about eight entries. Use `level: 2` for one nesting level only.
- Use the heading text as the label, shortened if needed.
- Place it beside the article, top-aligned. On phones the rail is narrow: check that long labels still
  read at 390px width (the mobile review flagged truncation).
- Give the TOC a label that says what it lists ("On this page").
- Pick `thumb` where the reader jumps between sections, such as a settings page. Pick `progress` for
  pages read top to bottom, such as docs and articles, where seeing how far you got helps.

## Accessibility and motion

- The list is a `nav` named by `label`. The current entry gets `aria-current="location"`.
- Links are real anchors to `#id`. Clicking one moves the thumb or fill straight to it and scrolls the
  heading to the top of the scroll area (smoothly, or instantly at Instant speed). The mark stays
  on the clicked entry until that scroll ends. An article with its own scroll root scrolls independently of the page.
- The progress fill eases between links at move speed and is instant at Instant speed. A scroll by
  keyboard lands the fill at once, so it never trails a held key. The rail is decoration and hidden
  from screen readers; `aria-current` carries the position.
- Long entries fade out at the edge instead of ending in "…".
- The current section is the last heading that has passed the top third of the scroll area. At the
  bottom of the page the last entry is current, so the final section can be reached.
- Hover moves to the nearest link, with no dead zones between links.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-table-of-contents-padding` | Left and right padding of each link | 12px |
| `--ruby-table-of-contents-radius` | Corner radius of links and the highlight | 10px |
| `--ruby-table-of-contents-font-size` | Top-level link size; second-level links stay 12px | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Every `id` in `items` must exist as an element `id` in the page. A missing heading makes the link do
  nothing and the entry never becomes current.
- When the article scrolls inside a container other than the sidebar's panel, pass `scrollRoot`.
  Otherwise the TOC listens to the window and never updates.
- `items` is read as a whole. Pass a new array when the headings change; mutating one in place does not
  update the list.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyToc, type RubyTocItem } from '@reazndev/ruby-ui/navigation';

const sections = (prefix: string): RubyTocItem[] => [
  { id: `${prefix}-intro`, label: 'Introduction' },
  { id: `${prefix}-layers`, label: 'Layers' },
  { id: `${prefix}-paint`, label: 'Paint', level: 2 },
  { id: `${prefix}-shape`, label: 'Shape engine' },
  { id: `${prefix}-corners`, label: 'Inverted corners', level: 2 },
  { id: `${prefix}-motion`, label: 'Motion' },
];

@Component({
  selector: 'app-example',
  imports: [RubyToc],
  templateUrl: './example.html',
})
export class Example {
  protected readonly nested = sections('nested');
}
```

```html
<div class="doc">
  <ruby-toc
    [items]="nested"
    [scrollRoot]="nestedRoot"
  />
  <article #nestedRoot>
    @for (s of nested; track s.id) {
      <section>
        <h3
          [id]="s.id"
          [class.sub]="s.level === 2"
          >{{ s.label }}</h3
        >
        <p
          >Layers, paint and motion come from tokens, so a theme or speed change applies
          everywhere at once.</p
        >
        <p>Every surface is drawn by one shape engine with G2 corners.</p>
      </section>
    }
  </article>
</div>
```
