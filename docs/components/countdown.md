---
name: Countdown
group: Data display
classes: [RuCountdown]
selectors: [ru-countdown]
showcase: /disp-countdown
summary: Time left until a moment or through a span, each unit rolling down; for launches, offers, timers and rate-limit waits
layer: 0 inline, +1 tiles
related: [sliding-number, number-flow, progress, relative-time]
---

# Countdown

Counts down to a moment (`to`) or through a span of time (`duration`), each unit rolling down with
the sliding number; wrapping units (00 → 59) keep rolling the same way.

## Use it when / not when

- A launch, an offer or an event starts at a known moment: `[to]`.
- A timer the user starts and pauses (a focus session, a resend code wait): `[duration]` with `paused`.
- Time since something happened ("3 hours ago"): the [relative time](relative-time.md) pipe.
- Progress through work without a known end time: [progress](progress.md).

## Quick start

```ts
import { RuCountdown } from '@reazndev/ruby-ui';
// imports: [RuCountdown]
```

```html
<ru-countdown [to]="launch" look="tiles" />
<ru-countdown [duration]="5 * 60_000" format="ms" [paused]="paused()" (ended)="resend()" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-countdown` | `to: Date \| number \| string \| null = null`<br>`duration: number \| null = null`<br>`paused: boolean = false`<br>`format: 'auto' \| 'dhms' \| 'hms' \| 'ms' = 'auto'`<br>`look: 'inline' \| 'tiles' = 'inline'`<br>`unitLabels: Partial<Record<RuCountdownUnit, string>> = –`<br>`endedText: string = 'Time is up'`<br>`(ended): void` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `to` | Date, epoch ms or ISO string | Counting to a moment. Wins over `duration`; a moment keeps moving while paused |
| `duration` | ms | Counting through a span from when it is set; `paused` freezes the time left and resumes from it |
| `format` | `auto` (default), `dhms`, `hms`, `ms` | Which units show. `auto` picks them once from the span at the start, so a unit never drops out mid-run |
| `look` | `inline` (default), `tiles` | `inline` sits in text with colons; `tiles` gives each unit a raised card with its name under it |
| `unitLabels` | `{ d, h, m, s }` | Tile captions (English short names by default) |
| `endedText` | string | Read out once when the time runs out ("Time is up") |

`restart()` starts a `duration` countdown over. `remaining()` and `ended()` are public signals.

## Patterns

```html
<!-- In a sentence: inherits the text's size and colour -->
<p>Early-bird pricing ends in <ru-countdown [to]="cutoff" format="hms" />.</p>

<!-- A resend timer with a template ref -->
<ru-countdown #wait [duration]="30_000" format="ms" (ended)="canResend.set(true)" />
<button ruButton (click)="send(); wait.restart()">Resend code</button>
```

## Design advice

- Use `tiles` once per screen, for the headline moment. Inline everywhere else.
- Show the least precision that still matters: `hms` for a same-day deadline, `ms` for a short timer.
- Say what happens at zero next to it, and give the ended state something to do (`ended` output).

## Accessibility and motion

- The host is a `role="timer"` that is not live, so screen readers never announce every second. Its
  label says the time left in words ("2 hours, 5 minutes left"), updated each minute and every ten
  seconds in the last minute. The end is announced once, politely.
- Digits roll down with the sliding number; the colons blink while running and hold still when
  paused, ended or at Instant. At Instant the digits change without rolling.
- The clock reads real time, so a hidden tab never drifts it; it stops ticking while hidden.

## Gotchas

- `to` and `duration` together: `to` wins.
- A `to` in the past shows zeros and the ended state at once, and `ended` fires once on the first
  render. Check the moment yourself if that should not count as ending.
- `restart()` only applies to `duration`.
