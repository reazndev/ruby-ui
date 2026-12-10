---
name: Tour
group: Overlays
classes: [RuTour, RuTourTarget, RuTourStepTemplate]
selectors: [ru-tour, [ruTourTarget], ng-template[ruTourStep]]
showcase: /ovl-tour
summary: Step-by-step coachmarks anchored via floating-ui with a G2-smoothed spotlight cut-out drawn by the shape engine
layer: +2 floating card over --scrim spotlight
related: [popover, dialog-and-alert-dialog, onboarding-checklist, stepper]
---

# Tour

Step-by-step coachmarks anchored to page elements via ng-primitives' floating-ui, paired with a
G2-smoothed spotlight cut-out drawn through the shape engine (`shapePath`).

## Use it when / not when

- Use it to introduce key controls in a new workspace or announce a multi-step feature.
- For a persistent list of setup tasks the user completes at their own pace, use
  [onboarding-checklist](onboarding-checklist.md).
- For a single contextual hint on one control, use [popover](popover.md).

## Quick start

```ts
import { RU_TOUR, RuTourStep } from '@reazndev/ruby-ui';
// imports: [RU_TOUR]

protected readonly open = signal(false);
protected readonly step = signal(0);
protected readonly steps: RuTourStep[] = [
  { target: 'search', title: 'Quick search', description: 'Jump to any project or doc.', placement: 'bottom-start' },
  { target: 'create', title: 'New project', description: 'Start from a template.', placement: 'bottom-end' },
];
```

```html
<input ruTourTarget="search" />
<button ruButton ruTourTarget="create">New project</button>
<ru-tour [(open)]="open" [(step)]="step" [steps]="steps" (finished)="done()" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-tour` (RuTour) | `steps: readonly RuTourStep[] = required`<br>`[(open)]: boolean = false`<br>`[(step)]: number = 0`<br>`padding: number = 8`<br>`placement: NgpPlacement = 'bottom'`<br>`showSkip: boolean = true`<br>`dismissible: boolean = true`<br>`nextLabel: string = 'Next'`<br>`backLabel: string = 'Back'`<br>`skipLabel: string = 'Skip'`<br>`finishLabel: string = 'Done'`<br>`(finished): void`<br>`(skipped): number` |
| `[ruTourTarget]` (RuTourTarget) | `ruTourTarget: string = required` |
| `ng-template[ruTourStep]` (RuTourStepTemplate) | – |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `steps` | `readonly RuTourStep[]` | Ordered list of targets, titles, descriptions and optional placements |
| `[(open)]` | boolean | Controls visibility of the spotlight and popover |
| `[(step)]` | number | Zero-based active step index |
| `padding` | number (default `8`) | Breathing room in pixels around the spotlight cut-out |
| `dismissible` | boolean (default `true`) | Whether clicking the dimmed backdrop skips the tour |
| `showSkip` | boolean (default `true`) | Shows the Skip button before the final step |

## Patterns

```html
<!-- Custom step body template -->
<ru-tour [(open)]="open" [(step)]="step" [steps]="steps">
  <ng-template ruTourStep let-s let-index="index" let-total="total">
    <p>{{ s.description }}</p>
  </ng-template>
</ru-tour>
```

## Design advice

- Keep tours to 3–5 steps with short, scannable descriptions.
- Let users dismiss at any time with Skip, Close, or Escape, and never auto-trigger a tour on every visit.

## Accessibility and motion

- Uses `role="dialog"`, `aria-modal="true"` and `NgpFocusTrap` so Tab stays inside the coachmark.
- Focus moves into the card on open and returns to the previously focused element on finish or skip.
- `ArrowRight` / `ArrowLeft` step forward and back; `Escape` skips. Screen readers receive polite
  announcements (`"Step X of Y: <title>"`).
- Motion: the popover grows from the target on open, glides to each new target with directional
  blur, and swaps step content in the direction of travel. The spotlight cut-out springs via
  `RuShapeAnimator` and snaps immediately at Instant.

## Gotchas

- Targets can be `[ruTourTarget]` ids, CSS selectors, `HTMLElement` instances or callback functions.
- If a step's target is not in the DOM when the step becomes active, the tour closes cleanly.
