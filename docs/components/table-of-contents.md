---
name: Table of contents
group: Navigation
classes: [RubyToc]
selectors: [ruby-toc]
showcase: /table-of-contents
summary: In-page section links that follow the scroll and mark the section the reader is in; reach for it on long articles and docs pages
layer: "−1 (rail), ruby thumb on the rail"
related: [sidebar, breadcrumbs, tabs]
---

# Table of contents

Section links for one page that track the scroll: the section being read is marked, and a ruby thumb
slides along a rail to it. Clicking a link scrolls to its heading.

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
| `ruby-toc` | `items: readonly RubyTocItem[] = required`<br>`scrollRoot: HTMLElement \| null = null`<br>`label: string = 'On this page'` |
<!-- api:end -->

## Options

- `items`: one entry per heading, with `id` (the heading's `id` in the page), `label` and `level`
  (1 for a section, 2 for a subsection; subsections are indented and set smaller).
- `scrollRoot`: the element that scrolls, when the article scrolls inside its own container. Leave it
  empty to follow the window.
- `label` (default `On this page`): names the navigation landmark.

## Patterns

```html
<!-- Article in its own scroll container: pass the container -->
<div class="doc">
  <ruby-toc [items]="sections" [scrollRoot]="article" />
  <article #article>…</article>
</div>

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

## Accessibility and motion

- The list is a `nav` named by `label`. The current entry gets `aria-current="location"`.
- Links are real anchors to `#id`. Clicking one moves the thumb straight to it and scrolls the
  heading to the top of the scroll area (smoothly, or instantly at Instant speed). The thumb stays
  on the clicked entry until that scroll ends.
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
- When the article scrolls inside a container, pass `scrollRoot`. Otherwise the TOC listens to the
  window and never updates.
- `items` is read as a whole. Pass a new array when the headings change; mutating one in place does not
  update the list.
