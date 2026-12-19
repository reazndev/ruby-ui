---
name: Step track
group: Navigation
classes: [RubyStepTrack]
selectors: [ruby-step-track]
showcase: /step-track
summary: A row of grooves that shows done, current and next steps for progress that is not a stepper, such as a setup checklist; reach for it to show how far along a list the user is
layer: "−1 (grooves), ruby fill"
related: [stepper, progress]
---

# Step track

## Example structure

```text
div
  div
    span
    span
  ruby-step-track
```

The row of grooves from the stepper, on its own: each step is one groove that fills with ruby once
the step is done or current. It shows progress; it does not navigate.

## Use it when / not when

- Use it for a checklist where each step represents a task.
- A flow the user moves through with Back and Continue: [stepper](stepper.md).
- Steps the user can click to jump to: [tabs](tabs.md) or [stepper](stepper.md).
- A single percentage for one task: [progress](progress.md).

## Quick start

```ts
import { RubyStepTrack, RubyStepTrackStep } from '@reazndev/ruby-ui/navigation';
// imports: [RubyStepTrack]

readonly steps: RubyStepTrackStep[] = [
  { state: 'done', label: 'Account' },
  { state: 'current', label: 'Team' },
  { state: 'next', label: 'Plan' },
];
```

```html
<ruby-step-track [steps]="steps" aria-label="Setup progress" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-step-track` | `steps: readonly RubyStepTrackStep[] = required` |
<!-- api:end -->

## Options

| `state` | Groove | Use it for |
|---|---|---|
| `done` | Filled with ruby | Steps the user has finished |
| `current` | Filled with ruby, same as `done` | The step in progress |
| `next` | Empty | Steps still ahead |

- `label` on a step: read by screen readers as "Team, done". Set it on every step.
- `aria-label` on the track: names the whole row, such as "Setup steps".

## Patterns

```ts
import { computed, signal } from '@angular/core';

readonly names = ['Account', 'Team', 'Plan'];
readonly current = signal(1);
readonly track = computed<RubyStepTrackStep[]>(() =>
  this.names.map((label, i) => ({
    label,
    state: i < this.current() ? 'done' : i === this.current() ? 'current' : 'next',
  })),
);
```

```html
<!-- Track above a checklist, with the count as text -->
<ruby-step-track [steps]="track()" aria-label="Setup progress" />
<p>{{ current() + 1 }} of {{ names.length }}</p>
```

## Design advice

- Keep the count small. The track is a row that shares its width between the steps.
- Show the words next to it ("2 of 4"). The track itself has no text.
- Use `current` for the one step in progress and `done` for the rest. Because the two fill the same,
  say which one is in progress in text.
- Don't use it for navigation. It has no buttons.

## Accessibility and motion

- The host is a list and each groove is a list item with the step's `label` when there is one.
- The track is not focusable and has no keyboard behaviour; the names are what assistive tech reads.
- Motion: a groove fills from the left with ease-out when its step becomes done or current, and
  empties at the same speed when the state goes back.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-step-track-height` | Groove thickness | 4px |
| `--ruby-step-track-gap` | Space between segments | 6px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `done` and `current` look identical. A track alone does not show which step is in progress.
- A step without a `label` is an unnamed list item, silent for screen readers.
- The stepper's grooves look the same but are drawn by the stepper, not by this component.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyStepTrack, type RubyStepTrackStep } from '@reazndev/ruby-ui/navigation';

const SETUP_STEPS = [
  'Create a project',
  'Invite your team',
  'Connect GitHub',
  'Write your first issue',
];

function trackSteps(done: number): RubyStepTrackStep[] {
  return SETUP_STEPS.map((label, i) => {
    if (i < done) {
      return { label, state: 'done' };
    }
    return { label, state: i === done ? 'current' : 'next' };
  });
}

@Component({
  selector: 'app-example',
  imports: [RubyStepTrack],
  templateUrl: './example.html',
})
export class Example {
  protected readonly started = trackSteps(0);
}
```

```html
<div class="demo setup">
  <div class="row between"
    ><span class="m">Set up your workspace</span><span class="s">1 of 4</span></div
  >
  <ruby-step-track
    [steps]="started"
    aria-label="Setup steps"
  />
</div>
```
