import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/** Where a step stands: reached (`done`), the one in progress (`current`), or still ahead (`next`). */
export type RuStepState = 'done' | 'current' | 'next';

export interface RuStepTrackStep {
  readonly state: RuStepState;
  /** Read by screen readers, as in "Invite your team, done". */
  readonly label?: string;
}

/**
 * The stepper's row of grooves on its own, for progress that is not a stepper (an onboarding
 * checklist). Each step's groove fills with ruby on the spring once it is done or current.
 *
 *   <ru-step-track [steps]="[{ state: 'done' }, { state: 'current' }, { state: 'next' }]" />
 */
@Component({
  selector: 'ru-step-track',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-step-track', role: 'list' },
  template: `
    @for (step of steps(); track $index) {
      <span class="ru-step-seg" role="listitem" [attr.data-state]="step.state" [attr.aria-label]="step.label ?? null"></span>
    }
  `,
  styleUrl: './step-track.scss',
})
export class RuStepTrack {
  readonly steps = input.required<readonly RuStepTrackStep[]>();
}
