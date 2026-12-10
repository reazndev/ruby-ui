---
name: Auto skeleton
group: Feedback and status
classes: [RuAutoSkeleton]
selectors: [[ruSkeleton]]
showcase: /fb-skeleton
summary: A directive that turns real loading content into its own skeleton, drawing bones over each line, image and control; use it as the default loading state for any region that loads data
layer: -1 (the bones; the host paints nothing)
related: [skeleton, spinner, list, table, card-and-notch-card, line-chart]
---

# Auto skeleton

Put `[ruSkeleton]` on the element that loads. While it is true, the content keeps its layout, invisible,
and each line of text, image, icon and control becomes a bone of the same size and corners. When it
turns false, the bones dissolve and the content sharpens in.

## Use it when / not when

- Any region that loads data: cards, lists, tables, charts, pickers and settings. This is the default
  loading state.
- A single button or field waiting for a request: [spinner](spinner.md), or `loading` on a button.
- Markup that does not exist yet: [skeleton](skeleton.md) places blocks by hand.
- A chart with no data yet: it has its own `state="loading"` (see [line-chart](line-chart.md)). Put
  `ruSkeleton` around a card that holds a chart and other content.

## Quick start

```ts
import { RuAutoSkeleton, RuCard, skeletonSamples } from '@reazndev/ruby-ui';
// imports: [RuAutoSkeleton, RuCard]

data = signal<{ name: string; role: string }[] | null>(null);
loading = computed(() => this.data() === null);
people = computed(() => this.data() ?? skeletonSamples(4, { name: 'Placeholder name', role: 'Role' }));
```

```html
<ru-card [ruSkeleton]="loading()">
  @for (p of people(); track $index) {
    <div><b>{{ p.name }}</b> {{ p.role }}</div>
  }
</ru-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruSkeleton]` as ruSkeleton | `ruSkeleton: boolean = false`<br>`ruSkeletonDelay: number = 150`<br>`ruSkeletonMinDuration: number = 400`<br>`ruSkeletonFrom: 'top' \| 'bottom' \| 'left' \| 'right' \| 'center' = 'top'` |
<!-- api:end -->

## Options

| Input | Default | What it does |
|---|---|---|
| `ruSkeleton` | `false` | Loading flag. While true, the region shows bones |
| `ruSkeletonDelay` | `150` | Milliseconds before bones show, so fast loads never flash |
| `ruSkeletonMinDuration` | `400` | Milliseconds bones stay once shown, so they never blink |
| `ruSkeletonFrom` | `'top'` | Side the content reveals from (`'top' \| 'bottom' \| 'left' \| 'right' \| 'center'`) |

Attributes used inside the region:

- `ruSkeletonSkip`: the element stays as it is while loading (titles, filters, always-on controls).
- `ruBone="50%"`: draw the whole element as one bone with that corner radius.

`skeletonSamples(count, sample)` lays out rows before data arrives. Each sample's text sets the
length of its bar. Pass a function to vary each sample.

## Patterns

```html
<!-- Title stays visible, the rows become bones -->
<ru-card [ruSkeleton]="loading()">
  <span class="title" ruSkeletonSkip>Requests</span>
  <ru-list>
    @for (r of rows(); track $index) { <span>{{ r.name }}</span> }
  </ru-list>
</ru-card>

<!-- One bone for an element with its own radius -->
<div ruBone="50%" class="avatar-slot">…</div>

```

## Design advice

- Render the real structure with sample data while loading. The layout comes from the samples, so
  they should have text of about the same length as the real data.
- Keep filters, tabs and headings outside the bones with `ruSkeletonSkip`. The user can still reach them.
- Put the directive on the region that shows the data, not on the whole page.
- Keep the default delay and minimum duration. They make fast and slow loads look equally calm.
- Use it on every region that can load, so a loading page looks consistent.

## Accessibility and motion

- The region gets `aria-busy="true"` while loading. The sample content is inert and out of the tab
  order, and the bones are hidden from assistive tech.
- Controls inside the region are inert while loading unless they carry `ruSkeletonSkip`.
- Announce the result when it matters (a toast, or a live region), since bones say nothing aloud.
- Reloads with data on screen fade the bones in over the content. Ending the load makes the bones
  dissolve from the `ruSkeletonFrom` side (top by default, or out from `center`) while the content
  sharpens in. A single light sweep crosses all bones; it holds still at Instant.

## Gotchas

- On the first load, sample text is hidden during the delay, so a load that ends within 150 ms
  never shows bones at all.
- Later loads keep the existing content on screen until the delay elapses, then dim.
- The bones are portaled to `document.body`. Stacking follows the host, and the host's `:last-child`
  rules are unaffected.
- Bones take their size from the rendered sample. Samples with no text or no size give no bones.
