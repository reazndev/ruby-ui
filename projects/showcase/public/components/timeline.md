---
name: Timeline
group: Data display
classes: [RubyTimeline, RubyTimelineItem]
selectors: [ruby-timeline, ruby-timeline-item]
showcase: /timeline
summary: A vertical list of dated events joined by a connector line; reach for it for an activity log or a history of changes
layer: +1 (the badges look only; the rail has none)
related: [relative-time, auto-skeleton, in-view-and-stagger]
---

# Timeline

## Example structure

```text
ruby-timeline
  ruby-timeline-item
```

A vertical list of dated events on a connector line, with icon badges or a thin rail and a relative
time on each item.

## Use it when / not when

- Use it for a history of events in order: deploys, comments, status changes, audit entries.
- A sequence of steps the user must complete: [stepper](stepper.md).
- For a single event, put the [time](relative-time.md) and branch side by side.
- A table of many rows with columns: [table](table.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyTimelineImports } from '@reazndev/ruby-ui/data';
import { rubyCheck, rubyTag } from '@reazndev/ruby-ui/icons';
// imports: [RubyTimelineImports]

protected readonly rubyCheck = rubyCheck;
protected readonly rubyTag = rubyTag;
protected readonly events = signal([
  { id: 'deploy', at: new Date(), text: 'Deployed to production' },
]);
```

```html
<ruby-timeline [loading]="!events().length">
  @for (e of events(); track e.id) {
    <ruby-timeline-item [time]="e.at" [icon]="rubyCheck">{{ e.text }}</ruby-timeline-item>
  }
</ruby-timeline>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-timeline` (RubyTimeline) | `look: 'badges' \| 'rail' = 'badges'`<br>from primitive: step, loading, rubySkeletonDelay, rubySkeletonMinDuration, rubySkeletonFrom |
| `ruby-timeline-item` (RubyTimelineItem) | `time: RubyTimeInput = required`<br>`icon: RubyIconData = –` |
<!-- api:end -->

## Options

Dates follow Angular’s `LOCALE_ID`. An invalid date leaves the time blank.

| Look | Looks like | Use it for |
|---|---|---|
| `badges` (default) | Raised round icon badges on the connector; the time sits under the text | A few events, each with an icon |
| `rail` | Small dots on a thin connector; the time sits on the right | Long, dense logs without icons |

## Patterns

```html
<!-- Activity with icons, newest first -->
<ruby-timeline>
  <ruby-timeline-item [time]="deployedAt" [icon]="rubyCheck">Deployed to production</ruby-timeline-item>
  <ruby-timeline-item [time]="taggedAt" [icon]="rubyTag">Tagged v0.4.0</ruby-timeline-item>
</ruby-timeline>

<!-- Dense log, no icons -->
<ruby-timeline look="rail" [step]="20">
  @for (row of log; track row.id) {
    <ruby-timeline-item [time]="row.at">{{ row.text }}</ruby-timeline-item>
  }
</ruby-timeline>

<!-- Loading: bones over the list, sample rows while there are no events yet -->
<ruby-timeline [loading]="loading()">
  @for (e of events(); track e.id) {
    <ruby-timeline-item [time]="e.at" [icon]="rubyCheck">{{ e.text }}</ruby-timeline-item>
  }
</ruby-timeline>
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

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-timeline-gap` | Space between items | 20px (badges), 18px (rail) |
| `--ruby-timeline-font-size` | Text size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `time` must be a valid date. An invalid value throws, because the item formats it with
  `toISOString()` and the relative pipe.
- Without `icon`, the marker is an empty badge or dot. Use `look="rail"` for a list with no icons.
- `loading` shows sample rows only while there are no items. Once items exist, the bones cover them.
- `step` is in milliseconds at the default speed and scales with the global speed. You can bind it
  along with `[loading]` when importing Timeline from `@reazndev/ruby-ui/data`.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyTimelineImports, type RubyTimelineLook } from '@reazndev/ruby-ui/data';
import {
  rubyCheck,
  rubyGitBranch,
  rubyMessageSquare,
  rubyTag,
  rubyZap,
} from '@reazndev/ruby-ui/icons';

const ago = (minutes: number) => Date.now() - minutes * 60_000;

const EVENTS = [
  { text: 'Deployed to production', at: ago(12), icon: rubyCheck },
  { text: 'Review comment on the table', at: ago(95), icon: rubyMessageSquare },
  { text: 'Tagged v0.4.0', at: ago(60 * 26), icon: rubyTag },
  { text: 'Merged night-run into main', at: ago(60 * 24 * 3), icon: rubyGitBranch },
  { text: 'Shape engine got faster', at: ago(60 * 24 * 9), icon: rubyZap },
];

@Component({
  selector: 'app-example',
  imports: [RubyTimelineImports],
  templateUrl: './example.html',
})
export class Example {
  protected readonly versions: Array<{ name: string; label: string; look: RubyTimelineLook }> = [
    { name: 'Icon badges', label: 'look="badges", default', look: 'badges' },
    { name: 'Dot rail', label: 'look="rail"', look: 'rail' },
  ];
  protected readonly events = EVENTS;
}
```

```html
@for (v of versions; track v.name) {

    <ruby-timeline
      class="demo"
      [look]="v.look"
    >
      @for (e of events; track e.text) {
        <ruby-timeline-item
          [time]="e.at"
          [icon]="e.icon"
          >{{ e.text }}</ruby-timeline-item
        >
      }
    </ruby-timeline>

}
```
