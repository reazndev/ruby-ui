---
name: Tour
group: Overlays
classes: [RuTour]
selectors: [ru-tour]
showcase: /ovl-tour
summary: A guided walkthrough that spotlights one element at a time with a card beside it; for onboarding and new features
layer: scrim over the page, card +2
related: [popover, onboarding-checklist, dialog-and-alert-dialog]
---

# Tour

A spotlight cut out of the dimmed page around one element at a time, with a card beside it: step
count, title, text, Back and Next. The hole has G2 corners from the shape engine; between steps it
travels to the next target while the card glides after it and its text slides the way you are going.

## Use it when / not when

- First-run onboarding of a screen with a few key places (three to six steps).
- Announcing a new feature where it lives.
- A list of setup tasks the user does at their own pace: [onboarding checklist](onboarding-checklist.md).
- One hint about one control: a [popover](popover.md) or a [tooltip](tooltip.md).

## Quick start

```ts
import { RuTour, RuTourStep } from '@reazndev/ruby-ui';
// imports: [RuTour]

steps: RuTourStep[] = [
  { title: 'Welcome', body: 'A quick look around.' },                       // no target: centred
  { target: '#search', title: 'Search', body: 'Press ⌘K from anywhere.', placement: 'bottom-start', radius: 999 },
  { target: this.newButton, title: 'Create', body: 'Start here.', placement: 'top-end' },
];
```

```html
<ru-tour [steps]="steps" [(open)]="touring" (finished)="markSeen()" (skipped)="markSeen()" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-tour` | `steps: readonly RuTourStep[] = required`<br>`[(open)]: boolean = false`<br>`[(step)]: number = 0`<br>`blockTarget: boolean = false`<br>`dismissible: boolean = false`<br>`nextLabel: string = 'Next'`<br>`backLabel: string = 'Back'`<br>`doneLabel: string = 'Done'`<br>`skipLabel: string = 'Skip'`<br>`offset: number = 14`<br>`(finished): void`<br>`(skipped): number` |
<!-- api:end -->

## Options

| Step field | Values | Use it for |
| --- | --- | --- |
| `target` | element, `ElementRef` or CSS selector | What to spotlight. None (or not found) centres the card on a dimmed page |
| `placement` | floating-ui placement (`bottom`) | The card's side of the target; it flips when there is no room |
| `padding` | px (8) | Room between the target and the hole's edge |
| `radius` | px (14) | The hole's corners; pass 999 for a pill target |

| Input | Values | Use it for |
| --- | --- | --- |
| `[(open)]`, `[(step)]` | boolean, index | Start, stop and jump |
| `blockTarget` | boolean (false) | Keep the highlighted element from being pressed |
| `dismissible` | boolean (false) | A press on the dimmed page ends the tour |
| `nextLabel`, `backLabel`, `doneLabel`, `skipLabel` | strings | Button text |

Outputs: `finished` (Done on the last step), `skipped` (the step index where Skip, Escape or a
press outside ended it).

## Design advice

- One idea per step, one or two short sentences. Five steps is plenty.
- Point at things that are on screen when the step shows; the tour scrolls the target into view.
- Offer the tour, don't force it: start it from a button or once per user, and store that it ran.

## Accessibility and motion

- The card is a `role="dialog"` with focus on its main button when it opens; focus returns to where
  it was when the tour ends. ← / → move between steps, Enter presses the focused button, Escape skips.
- The highlighted element stays clickable unless `blockTarget` is set; the rest of the page is not.
- Motion: the scrim fades in, the card grows from the side facing the target. Between steps the
  hole travels with ease-in-out (both ends measured live, so a page that scrolls under it stays on
  target), the card glides with a motion blur and its text slides in the direction of travel. At
  Instant every change is immediate.

## Gotchas

- One `ru-tour` per screen; it renders nothing in place (the card and the scrim are portaled).
- Selectors are looked up when the step shows, so a target can render later than the tour.
