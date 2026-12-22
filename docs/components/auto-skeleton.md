---
name: Auto skeleton
group: Feedback and status
classes: [RubyAutoSkeleton]
selectors: [[rubySkeleton]]
showcase: /skeleton
summary: A directive that turns real loading content into its own skeleton, drawing bones over each line, image and control; use it as the default loading state for any region that loads data
layer: -1 (the bones; the host paints nothing)
related: [skeleton, spinner, list, table, card-and-notch-card, line-chart]
---

# Auto skeleton

Put `[rubySkeleton]` on the element that loads. While it is true, the content keeps its layout, invisible,
and each line of text, image, icon and control becomes a bone of the same size and corners. When it
turns false, the bones dissolve and the content sharpens in.

## Use it when / not when

- Any region that loads data: cards, lists, tables, charts, pickers and settings. This is the default
  loading state.
- A single button or field waiting for a request: [spinner](spinner.md), or `loading` on a button.
- Markup that does not exist yet: [skeleton](skeleton.md) places blocks by hand.
- A chart with no data yet: it has its own `state="loading"` (see [line-chart](line-chart.md)). Put
  `rubySkeleton` around a card that holds a chart and other content.

## Quick start

```ts
import { signal, computed } from '@angular/core';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/auto-skeleton';
import { skeletonSamples } from '@reazndev/ruby-ui/feedback';
import { RubyCardImports } from '@reazndev/ruby-ui/card';
// imports: [RubyAutoSkeleton, RubyCardImports]

data = signal<{ name: string; role: string }[] | null>(null);
loading = computed(() => this.data() === null);
people = computed(() => this.data() ?? skeletonSamples(4, { name: 'Placeholder name', role: 'Role' }));
```

```html
<ruby-card [rubySkeleton]="loading()">
  @for (p of people(); track $index) {
    <div><b>{{ p.name }}</b> {{ p.role }}</div>
  }
</ruby-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubySkeleton]` as rubySkeleton | `rubySkeleton: boolean = false`<br>`rubySkeletonDelay: number = 150`<br>`rubySkeletonMinDuration: number = 400`<br>`rubySkeletonFrom: 'top' \| 'bottom' \| 'left' \| 'right' \| 'center' = 'top'` |
<!-- api:end -->

## Options

| Input | Default | What it does |
|---|---|---|
| `rubySkeleton` | `false` | Loading flag. While true, the region shows bones |
| `rubySkeletonDelay` | `150` | Milliseconds before bones show, so fast loads never flash |
| `rubySkeletonMinDuration` | `400` | Milliseconds bones stay once shown, so they never blink |
| `rubySkeletonFrom` | `'top'` | Side the content reveals from (`'top' \| 'bottom' \| 'left' \| 'right' \| 'center'`) |

Attributes used inside the region:

- `rubySkeletonSkip`: the element stays as it is while loading (titles, filters, always-on controls).
- `rubyBone="50%"`: draw the whole element as one bone with that corner radius.

`skeletonSamples(count, sample)` lays out rows before data arrives. Each sample's text sets the
length of its bar. Pass a function to vary each sample.

Set an app-wide default with `provideRuby({ defaults: { autoSkeleton: { delay: 200, minDuration: 500 } } })`, or with `provideRubyDefaults` for one part of the app. An input on the element wins. See [component defaults](../configuration.md#component-defaults).

## Patterns

```ts
import { RubyListImports } from '@reazndev/ruby-ui/list';
// imports: [RubyListImports]
```

```html
<!-- Title stays visible, the rows become bones -->
<ruby-card [rubySkeleton]="loading()">
  <span class="title" rubySkeletonSkip>Requests</span>
  <ruby-list>
    @for (r of people(); track $index) { <span>{{ r.name }}</span> }
  </ruby-list>
</ruby-card>

<!-- One bone for an element with its own radius -->
<div rubyBone="50%" class="avatar-slot">…</div>

```

## Design advice

- Render the real structure with sample data while loading. The layout comes from the samples, so
  they should have text of about the same length as the real data.
- Keep filters, tabs and headings outside the bones with `rubySkeletonSkip`. The user can still reach them.
- Put the directive on the region that shows the data, not on the whole page.
- Keep the default delay and minimum duration. They make fast and slow loads look equally calm.
- Use it on every region that can load, so a loading page looks consistent.

## Accessibility and motion

- A button marked `rubySkeletonSkip` stays visible and accepts clicks and keyboard focus during loading.
- The region gets `aria-busy="true"` while loading. The sample content is inert and out of the tab
  order, and the bones are hidden from assistive tech.
- Announce the result when it matters (a toast, or a live region), since bones say nothing aloud.
- Reloads with data on screen fade the bones in over the content. Ending the load makes the bones
  dissolve from the `rubySkeletonFrom` side (top by default, or out from `center`) while the content
  sharpens in. A single light sweep crosses all bones; it holds still at [Instant](../terms.md#speed-and-instant).

## Gotchas

- On the first load, sample text is hidden during the delay, so a load that ends within 150 ms
  never shows bones at all.
- Later loads keep the existing content on screen until the delay elapses, then dim.
- The bones are portaled to `document.body`. Stacking follows the host, and the host's `:last-child`
  rules are unaffected.
- Bones take their size from the rendered sample. Samples with no text or no size give no bones.
