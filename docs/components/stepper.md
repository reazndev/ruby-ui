---
name: Stepper
group: Navigation
classes: [RuStepper, RuStep]
selectors: [ru-stepper, ru-step]
showcase: /nav-stepper
summary: Steps of a short linear flow with Back and Continue and a groove per step; reach for it for a wizard or a form split into steps
layer: "−1 (step grooves, ruby fill), +1 (Continue button)"
related: [step-track, tabs, button, progress, dialog-and-alert-dialog]
---

# Stepper

Steps of a multi-step flow on the CDK stepper: one groove per step that fills with ruby as the user
goes on, a "2 of 4 · Team" caption, and Back and Continue under the content.

## Use it when / not when

- A short, ordered flow where each step needs the user's input: sign-up, setup, checkout.
- A progress row that isn't a stepper, such as a checklist: [step-track](step-track.md).
- Sections the user can open in any order: [tabs](tabs.md).
- One long task with a percentage: [progress](progress.md).
- A flow that must happen in a dialog: put the stepper inside [dialog-and-alert-dialog](dialog-and-alert-dialog.md).

## Quick start

```ts
import { RU_STEPPER } from '@reazndev/ruby-ui';
// imports: [RU_STEPPER]
```

```html
<ru-stepper (finish)="save()">
  <ru-step label="Account">…</ru-step>
  <ru-step label="Details">…</ru-step>
</ru-stepper>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-stepper` (RuStepper) | `label: string = 'Steps'`<br>`controls: boolean = true`<br>`backLabel: string = 'Back'`<br>`nextLabel: string = 'Continue'`<br>`finishLabel: string = 'Finish'`<br>`(finish): void` |
| `ru-step` (RuStep) | – |
<!-- api:end -->

## Options

- `controls` (default true): shows Back and Continue under the content. Set it to false to provide
  your own buttons; call `next()`, `previous()` or `reset()` on the stepper (a template reference).
- `backLabel` (default `Back`), `nextLabel` (default `Continue`), `finishLabel` (default `Finish`):
  the button texts. The showcase's deploy set is Previous, Next, Deploy.
- `label` (default `Steps`): names the row of steps for screen readers.
- `linear` (CDK stepper input, used in the showcase): the user cannot move past a step that is not
  completed.
- `(finish)`: fires when Continue is pressed on the last step.

## Patterns

```html
<!-- Own buttons, no built-in controls -->
<ru-stepper #s controls="false">
  <ru-step label="Account">…</ru-step>
</ru-stepper>
<button ruButton variant="primary" (click)="s.next()">Next</button>

<!-- Validate each step with its form -->
<ru-stepper linear (finish)="save()">
  <ru-step label="Account" [stepControl]="accountForm">…</ru-step>
  <ru-step label="Details" [stepControl]="detailsForm">…</ru-step>
</ru-stepper>

<!-- Deploy wording -->
<ru-stepper backLabel="Previous" nextLabel="Next" finishLabel="Deploy" (finish)="deploy()">…</ru-stepper>
```

## Design advice

- Keep the flow short, about three to six steps. Name each step in one or two words.
- Let Continue be the only primary button. Back stays quiet, as the component draws it.
- Keep the data in your component or a service, not in the step's content: a step's content is
  removed when the user moves on.
- Use `finishLabel` for the action that commits the flow ("Create workspace"), not a generic
  "Finish" when the action is specific.

## Accessibility and motion

- The header is a tablist: each groove is a tab with `aria-selected`, and the content is a tabpanel
  named by its step.
- Arrow keys, Home and End move between the grooves. A step that is not reachable is
  `aria-disabled`.
- Focus stays on the button that was pressed when the flow advances or goes back.
- Motion: the content swaps in the direction of travel with a motion blur; the panel height animates
  to the new step; the groove fills with ease-out; Back appears and leaves only when it truly appears
  or leaves; the Continue label crossfades to Finish in place. A reachable groove brightens its ring
  on hover and sinks a step on press; it never pushes.

## Gotchas

- `(finish)` fires from the Continue or Finish button. With `controls="false"` there is no such
  button, so `finish` never fires. Call your own method from your buttons instead.
- Back is absent on the first step, and Continue becomes Finish on the last. Don't add your own
  Back or Finish next to the built-in ones.
- Only the current step's content is in the DOM. Anything a step keeps in local component state is
  lost when the user moves on.
- The stepper draws its own grooves; it does not render `ru-step-track`. Use [step-track](step-track.md)
  for progress outside a stepper.
