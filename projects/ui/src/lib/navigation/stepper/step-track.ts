import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';

/** Where a step stands: reached (`done`), the one in progress (`current`), or still ahead (`next`). */
export type RubyStepState = 'done' | 'current' | 'next';

export interface RubyStepTrackStep {
  readonly state: RubyStepState;
  /** Read by screen readers, as in "Invite your team, done". */
  readonly label?: string;
}

/**
 * The stepper's row of grooves on its own, for progress that is not a stepper (a setup
 * checklist). Each step's groove fills with ruby on the spring once it is done or current.
 *
 *   <ruby-step-track [steps]="[{ state: 'done' }, { state: 'current' }, { state: 'next' }]" />
 */
@Component({
  selector: 'ruby-step-track',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-step-track', role: 'list' },
  template: `
    @for (step of steps(); track $index) {
      <span
        class="ruby-step-seg"
        role="listitem"
        [attr.data-state]="step.state"
        [attr.aria-label]="step.label ?? null"
      ></span>
    }
  `,
  styleUrl: './step-track.scss',
})
export class RubyStepTrack {
  readonly steps = input.required<readonly RubyStepTrackStep[]>();
}
