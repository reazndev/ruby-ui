---
name: Stepper
group: Navigation
classes: [RubyStepper, RubyStep, RubyStepLabelTemplate]
selectors: [ruby-stepper, ruby-step, ng-template[rubyStepLabel]]
showcase: /stepper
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
import { RubyStepperImports } from '@reazndev/ruby-ui/navigation';
// imports: [RubyStepperImports]
```

```html
<ruby-stepper (finish)="save()">
  <ruby-step label="Account">…</ruby-step>
  <ruby-step label="Details">…</ruby-step>
</ruby-stepper>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-stepper` (RubyStepper) | `label: string = 'Steps'`<br>`controls: boolean = true`<br>`backLabel: string = 'Back'`<br>`nextLabel: string = 'Continue'`<br>`finishLabel: string = 'Finish'`<br>`(finish): void`<br>`(blocked): number`<br>`linear: boolean = –`<br>`selectedIndex: number = –`<br>`selected: CdkStep \| undefined = –`<br>`orientation: StepperOrientation = –`<br>`(selectionChange): StepperSelectionEvent`<br>`(selectedIndexChange): number` |
| `ruby-step` (RubyStep) | `stepControl: StepControl = –`<br>`label: string = –`<br>`errorMessage: string = –`<br>`aria-label: string = –`<br>`aria-labelledby: string = –`<br>`state: StepState = –`<br>`editable: boolean = –`<br>`optional: boolean = –`<br>`completed: boolean = –`<br>`hasError: boolean = –`<br>`(interacted): CdkStep` |
| `ng-template[rubyStepLabel]` (RubyStepLabelTemplate) | – |
<!-- api:end -->

## Options

The inherited bindings come from [Angular CDK 22](https://github.com/angular/components/tree/22.3.0/src/cdk/stepper).
Bind `[(selectedIndex)]` to track the current step. Use `(selectionChange)` when you also need
the previous step. Ruby always draws a horizontal row and uses each step's `label` for its name.
The CDK's error and state inputs do not add icons or messages to that row.

- `controls` (default true): shows Back and Continue under the content. Set it to false to provide
  your own buttons; call `next()`, `previous()` or `reset()` on the stepper (a template reference).
- `backLabel` (default `Back`), `nextLabel` (default `Continue`), `finishLabel` (default `Finish`):
  the button texts. The showcase's deploy set is Previous, Next, Deploy.
- `label` (default `Steps`): names the row of steps for screen readers.
- `linear` (CDK stepper input, used in the showcase): the user cannot move past a step that is not
  completed.
- `(finish)`: fires when Continue is pressed on the last step.
- `ng-template rubyStepLabel` (`RubyStepLabelTemplate`, in `RubyStepperImports`) inside a
  `ruby-step`: your own content for the step's name in the caption, after "2 of 4 ·". The context is
  the step's `label`. Keep setting `label`: it still names the step's groove for screen readers.
- Set `controls` for an app or a route with `provideRubyDefaults({ stepper: { controls: false } })`
  ([configuration](../configuration.md)); `controls` on the element wins.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
// imports: [RubyButtonImports]
```

### Switch direction at runtime

Import `Dir` from `@angular/cdk/bidi` in the component that hosts the stepper. Bind its
`[dir]` to the same language setting as the document. The directive updates the CDK keyboard
manager when the language changes. Changing only `document.documentElement.dir` leaves the
root CDK direction at its initial value.

```html
<section [dir]="rtl() ? 'rtl' : 'ltr'">
  <ruby-stepper>
    <ruby-step label="Account">Account details</ruby-step>
    <ruby-step label="Profile">Profile details</ruby-step>
  </ruby-stepper>
</section>
```


```html
<!-- Continue stays on Account until ready is true. -->
<ruby-stepper linear>
  <ruby-step label="Account" [completed]="ready">Account details</ruby-step>
  <ruby-step label="Review">Review details</ruby-step>
</ruby-stepper>

<!-- Own buttons, no built-in controls -->
<ruby-stepper #s controls="false">
  <ruby-step label="Account">…</ruby-step>
</ruby-stepper>
<button rubyButton variant="primary" (click)="s.next()">Next</button>

<!-- Validate each step with its form -->
<ruby-stepper linear (finish)="save()">
  <ruby-step label="Account" [stepControl]="accountForm">…</ruby-step>
  <ruby-step label="Details" [stepControl]="detailsForm">…</ruby-step>
</ruby-stepper>

<!-- Deploy wording -->
<ruby-stepper backLabel="Previous" nextLabel="Next" finishLabel="Deploy" (finish)="deploy()">…</ruby-stepper>
```

## Design advice

- Keep the flow short, about three to six steps. Name each step in one or two words.
- Let Continue be the only primary button. Back stays quiet, as the component draws it.
- Keep the data in your component or a service, not in the step's content: a step's content is
  removed when the user moves on.
- Use `finishLabel` for the action that commits the flow ("Create workspace"), not a generic
  "Finish" when the action is specific.

## Accessibility and motion

- The body keeps the new step’s full height, including fractional pixels, as the swap ends.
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

- In linear mode, update the current step's control before changing `selectedIndex`.
  If CDK refuses the move, the stepper writes the active index back through `selectedIndexChange`.
- A blocked Continue or Finish marks the step control touched, reports the current zero-based index
  through `(blocked)` and focuses the first invalid field. Use `(blocked)` for a custom error summary.
  The caption announces successful navigation. An incomplete required final step blocks `(finish)`.

- `(finish)` fires from the Continue or Finish button. With `controls="false"` there is no such
  button, so `finish` never fires. Call your own method from your buttons instead.
- Back is absent on the first step, and Continue becomes Finish on the last. Don't add your own
  Back or Finish next to the built-in ones.
- Only the current step's content is in the DOM. Anything a step keeps in local component state is
  lost when the user moves on.
- The caption is a live region, so a `rubyStepLabel` template is read out when its step becomes
  current. Keep it short and text-only.
- The stepper draws its own grooves; it does not render `ruby-step-track`. Use [step-track](step-track.md)
  for progress outside a stepper.
