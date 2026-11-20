import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RU_STEPPER } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-stepper-page',
  imports: [SC_KIT, RU_STEPPER],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Stepper" lede="Steps of a flow; each groove fills as you go.">
      <sc-section title="With Back and Continue">
        <ru-stepper #s [selectedIndex]="1" (finish)="s.reset()">
          @for (step of steps; track step.label) {
            <ru-step [label]="step.label"><p>{{ step.text }}</p></ru-step>
          }
        </ru-stepper>
      </sc-section>
      <sc-section title="Without controls">
        <ru-stepper controls="false">
          @for (step of steps; track step.label) {
            <ru-step [label]="step.label"><p>{{ step.text }}</p></ru-step>
          }
        </ru-stepper>
      </sc-section>
    </sc-page>
  `,
  styles: `
    ru-stepper { width: 100%; max-width: 520px; }
    p { margin: 0; padding: 4px 2px; color: var(--fg-2); font-size: 13px; }
  `,
})
export class NavStepperPage {
  protected readonly steps = [
    { label: 'Account', text: 'Pick a name for the workspace.' },
    { label: 'Team', text: 'Invite the people you work with.' },
    { label: 'Plan', text: 'Choose a plan that fits.' },
    { label: 'Review', text: 'Check the details and finish.' },
  ];
}
