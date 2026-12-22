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

A pipe that turns a date into "2h ago" or "in 3 days", and refreshes recent values on one shared
timer.

## Use it when / not when

- Use it for a time people act on soon: last update, last run, time left, expiry in days.
- A record people cite or compare: show the absolute date, with the relative time next to it if
  useful.
- A time you need to format as a string outside a template: call `relativeTime()` from
  `@reazndev/ruby-ui/data` instead of the pipe.

## Quick start

```ts
import { RubyRelativeTimePipe } from '@reazndev/ruby-ui/relative-time-pipe';
// imports: [RubyRelativeTimePipe]
protected readonly updated = new Date(Date.now() - 2 * 60 * 60 * 1000);
protected readonly invite = { expires: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) };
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

An invalid date leaves the label blank. The pipe formats in the app's locale: Angular's `LOCALE_ID`
until [`RubyConfig.setLocale`](../configuration.md#change-the-language-live) changes it, and the text follows a change.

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

- `relativeTime()` outside a template takes the locale as its fourth argument and defaults to `'en'`.
- `null` and `undefined` render an empty string, so a missing value shows nothing rather than an error.
- Only values within the last or next day refresh. Older values stay as rendered until the page
  re-renders. The refresh is one 30-second timer for the whole page.
- The pipe is impure. It re-runs on every change detection, which is what keeps the text ticking.
