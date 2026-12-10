---
name: Timeline
group: Data display
classes: [RuTimeline, RuTimelineItem]
selectors: [ru-timeline, ru-timeline-item]
showcase: /data-timeline
summary: A vertical list of dated events joined by a connector line; reach for it for an activity log or a history of changes
layer: +1 (the badges look only; the rail has none)
related: [relative-time, key-value-inline, auto-skeleton, in-view-and-stagger]
---

# Timeline

A vertical list of dated events on a connector line, with icon badges or a thin rail and a relative
time on each item.

## Use it when / not when

- Use it for a history of events in order: deploys, comments, status changes, audit entries.
- A sequence of steps the user must complete: [stepper](stepper.md).
- Metadata for one item, such as time and branch: [key-value-inline](key-value-inline.md).
- A table of many rows with columns: [table](table.md).

## Quick start

```ts
import { RuTimeline, RuTimelineItem, ruCheck } from '@reazndev/ruby-ui';
// imports: [RuTimeline, RuTimelineItem]
```

```html
<ru-timeline [loading]="!events().length">
  @for (e of events(); track e.id) {
    <ru-timeline-item [time]="e.at" [icon]="ruCheck">{{ e.text }}</ru-timeline-item>
  }
</ru-timeline>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-timeline` (RuTimeline) | `look: 'badges' \| 'rail' = 'badges'`<br>from primitive: step, loading, ruSkeletonDelay, ruSkeletonMinDuration, ruSkeletonFrom |
| `ru-timeline-item` (RuTimelineItem) | `time: RuTimeInput = required`<br>`icon: RuIconData = –` |
<!-- api:end -->

## Options

| Look | Looks like | Use it for |
|---|---|---|
| `badges` (default) | Raised round icon badges on the connector; the time sits under the text | A few events, each with an icon |
| `rail` | Small dots on a thin connector; the time sits on the right | Long, dense logs without icons |

## Patterns

```html
<!-- Activity with icons, newest first -->
<ru-timeline>
  <ru-timeline-item [time]="deployedAt" [icon]="ruCheck">Deployed to production</ru-timeline-item>
  <ru-timeline-item [time]="taggedAt" [icon]="ruTag">Tagged v0.4.0</ru-timeline-item>
</ru-timeline>

<!-- Dense log, no icons -->
<ru-timeline look="rail" [step]="20">
  @for (row of log; track row.id) {
    <ru-timeline-item [time]="row.at">{{ row.text }}</ru-timeline-item>
  }
</ru-timeline>

<!-- Loading: bones over the list, sample rows while there are no events yet -->
<ru-timeline [loading]="loading()">
  @for (e of events(); track e.id) {
    <ru-timeline-item [time]="e.at" [icon]="ruCheck">{{ e.text }}</ru-timeline-item>
  }
</ru-timeline>
```

## Design advice

- Do sort newest first, as the showcase does, and say so in the heading when the order matters.
- Do keep each item to one line of text. The text is the only description; there is no second line.
- Do choose `badges` when the icons carry meaning and `rail` when the list is long.
- Don't give the list a surface of its own. It has none; put it on the ground or inside a card.
- Don't add per-item buttons inside the body. The item is a record, not a control.

## Accessibility and motion

- The host is a `list` and each item a `listitem`, so screen readers announce it as a list.
- The time is a `<time>` with a machine `datetime` and the full date as its tooltip. The relative text
  ("2h ago") is what screen readers read.
- The relative text does not announce as it changes. Nothing is a live region.
- Motion: items enter one after another the first time the list scrolls into view. `step` sets the
  delay between items. The connector is static.

## Gotchas

- `time` must be a valid date. An invalid value throws, because the item formats it with
  `toISOString()` and the relative pipe.
- Without `icon`, the marker is an empty badge or dot. Use `look="rail"` for a list with no icons.
- `loading` shows sample rows only while there are no items. Once items exist, the bones cover them.
- `step` is in milliseconds at the default speed and scales with the global speed.
