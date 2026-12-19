---
name: Relative time
group: Data display
classes: [RubyRelativeTimePipe]
selectors: [rubyRelativeTime]
showcase: /relative-time
summary: A pipe that formats a date as "2h ago" or "in 3 days" and keeps values from the last day ticking; reach for it for any time that reads better relative
layer: none
related: [timeline]
---

# Relative time

## Example structure

```text
ruby-list
  div rubyListItem
    time rubyMeta
p
```

A pipe that turns a date into "2h ago" or "in 3 days", and refreshes recent values on one shared
timer.

## Use it when / not when

- Use it for a time people act on soon: last update, last run, time left, expiry in days.
- A record people cite or compare: show the absolute date, with the relative time next to it if
  useful.
- A time you need to format as a string outside a template: call `relativeTime()` from the same file
  instead of the pipe.

## Quick start

```ts
import { RubyRelativeTimePipe } from '@reazndev/ruby-ui/data';
// imports: [RubyRelativeTimePipe]
```

```html
<time>{{ updated | rubyRelativeTime }}</time>
<time>{{ invite.expires | rubyRelativeTime: 'long' }}</time>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `rubyRelativeTime` | – |
<!-- api:end -->

## Options

An invalid date leaves the label blank.

| Style | Output for two hours ago | Use it for |
|---|---|---|
| `narrow` (default) | "2h ago" | Dense rows, metadata, tables |
| `short` | The Intl abbreviated form | Labels with a little more room |
| `long` | "2 hours ago" | Prose and sentences |

- Times within 45 seconds read as "now". Future times read as "in 3 days".
- Yesterday and tomorrow read as "yesterday" and "tomorrow" (Intl `numeric: 'auto'`).

## Patterns

```html
<!-- A list row -->
<ul>
  @for (run of runs; track run.id) {
    <li>{{ run.name }} · {{ run.finishedAt | rubyRelativeTime }}</li>
  }
</ul>

<!-- A sentence -->
<p>Your trial ends {{ trialEnds | rubyRelativeTime: 'long' }}.</p>

<!-- Empty values render nothing -->
<span>{{ maybeDate | rubyRelativeTime }}</span>
```

## Design advice

- Do use it for recent and near-future times. For a time more than a few weeks old, show the date.
- Do pair a relative time with the full date in a tooltip or `datetime`, as the timeline does.
- Don't mix styles in one list. Pick `narrow` for a column and keep it.
- Don't use it in text that gets copied out of the page; "2h ago" means nothing once it is pasted elsewhere.

## Accessibility and motion

- The output is plain text. Screen readers read the current value, and a change is not announced.
- Add a `datetime` attribute or a tooltip with the absolute date if the exact time matters to the reader.
- Motion: none. Text changes in place; there is no animation.

## Gotchas

- Invalid dates throw. Pass a `Date`, an ISO string or epoch milliseconds that parses.
- `null` and `undefined` render an empty string, so a missing value shows nothing rather than an error.
- Only values within the last or next day refresh. Older values stay as rendered until the page
  re-renders. The refresh is one 30-second timer for the whole page.
- The pipe is impure. It re-runs on every change detection, which is what keeps the text ticking.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyListImports } from '@reazndev/ruby-ui/display';
import { RubyRelativeTimePipe } from '@reazndev/ruby-ui/data';

const MINUTE = 60_000;

const ago = (minutes: number) => new Date(Date.now() - minutes * MINUTE);

@Component({
  selector: 'app-example',
  imports: [RubyListImports, RubyRelativeTimePipe],
  templateUrl: './example.html',
})
export class Example {
  protected readonly runs = [
    { name: 'Deploy to production', at: ago(0) },
    { name: 'Nightly build', at: ago(7) },
    { name: 'Visual tests', at: ago(2 * 60) },
    { name: 'Release notes', at: ago(26 * 60) },
  ];
  protected readonly trialEnds = ago(-3 * 24 * 60);
}
```

```html
<ruby-list class="demo">
  @for (run of runs; track run.name) {
    <div rubyListItem
      >{{ run.name }}<time rubyMeta>{{ run.at | rubyRelativeTime }}</time></div
    >
  }
</ruby-list>

<p class="m">Your trial ends {{ trialEnds | rubyRelativeTime: 'long' }}.</p>
```
