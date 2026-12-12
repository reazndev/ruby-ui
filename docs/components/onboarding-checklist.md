---
name: Onboarding checklist
group: Page-level patterns
classes: [RubyOnboardingChecklist]
selectors: [ruby-onboarding-checklist]
showcase: /pat-onboarding
summary: A first-use checklist with progress on a card, showing the next step and its action; reach for it on a home screen for a new account with setup steps
layer: −1 card
related: [progress, step-track, stepper, banner, toast-card]
---

# Onboarding checklist

A first-use card: a heading, a done count and a list of setup steps. The next step is open with its action, and a finished step checks off.

## Use it when / not when

- A home or dashboard for a new account, with three to six steps the app can detect as done.
- A form the user fills in one pass, step by step: [stepper](stepper.md).
- Tips and announcements: [banner](banner.md) or [toast-card](toast-card.md).
- A permanent progress meter with no actions: [progress](progress.md).

## Quick start

```ts
import { RubyOnboardingChecklist, RubyOnboardingStep } from '@reazndev/ruby-ui';
// imports: [RubyOnboardingChecklist]

readonly steps = signal<RubyOnboardingStep[]>([
  { id: 'project', title: 'Create a project', description: 'A home for the team’s issues.', action: 'Create project', done: true },
  { id: 'invite', title: 'Invite your team', description: 'Work moves faster together.', action: 'Invite people', done: false },
]);
```

```html
<ruby-onboarding-checklist heading="Get started" [steps]="steps()" (start)="run($event)" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-onboarding-checklist` | `heading: string = 'Get started'`<br>`steps: readonly RubyOnboardingStep[] = required`<br>`look: 'ring' \| 'list' = 'ring'`<br>`(start): RubyOnboardingStep` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `look` | `ring` (default), `list` | Ring: a progress ring, the next step with its action, and one bar per step. List: a progress bar and every step; the next one opens to show its description and action |
| `heading` | text, default "Get started" | The card title |
| `steps` (required) | `RubyOnboardingStep[]` | Each step: `id`, `title`, `done`, and optional `description` and `action` (the button label) |
| `(start)` | emits the step | The user pressed a step's action: navigate or open the flow |

## Patterns

```ts
// The app marks a step done when the thing really happens; the checklist follows
onInvited() {
  this.steps.update((list) => list.map((s) => (s.id === 'invite' ? { ...s, done: true } : s)));
}
```

```html
<!-- Every step on one screen: the list look -->
<ruby-onboarding-checklist look="list" [steps]="steps()" (start)="run($event)" />
```

## Design advice

- Titles are short verbs with the object; descriptions are one sentence; actions are verbs ("Invite people").
- Use `ring` on a home screen where it is a glance; use `list` when the user needs the whole plan.
- Mark a step done only when the app sees it happen. A button press alone is not done.
- The next step is always the first one not done. Order the array to set the path.
- Remove the card yourself once every step is done. With all steps done, the ring look shows "You're all set".

## Accessibility and motion

- The count reads "x of y done". The ring is labelled "Setup progress"; the step track is labelled "Steps" and names each step, with ", done" when finished.
- In the list look each step is a collapsible button: Enter and Space open it. Finished steps cannot be collapsed.
- Motion: in the list look, an open step's row brightens on hover and pushes in a little when pressed. Only steps that turn done during the session play the check. The mark pops into place, the progress and count move, and the next step comes up with a content swap. Steps done at first render do not animate.

## Gotchas

- The component keeps no state. Done flags come from your data; a reload shows whatever you stored.
- In the list look, a step the user closed stays closed until another step finishes. A finished step hands the open state to the next one.
- A step that is already done when the component first renders shows no animation.
