import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RU_STEPPER, RuStepperVariant } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-stepper-page',
  imports: [SC_KIT, RU_STEPPER],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Stepper" lede="Steps of a flow; the connector fills as you go.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-stepper #s [variant]="v.variant" [selectedIndex]="1">
              @for (step of steps; track step.label; let i = $index) {
                <ru-step [label]="step.label">
                  <div class="panel">
                    <p>{{ step.text }}</p>
                    <div class="row">
                      <button (click)="s.previous()" [disabled]="i === 0">Back</button>
                      <button class="go" (click)="s.next()" [disabled]="i === steps.length - 1">Continue</button>
                    </div>
                  </div>
                </ru-step>
              }
            </ru-stepper>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    ru-stepper { width: 100%; align-self: flex-start; }
    .panel { display: grid; gap: 14px; padding: 4px 2px; }
    p { margin: 0; color: var(--fg-2); font-size: 13px; }
    .row { display: flex; justify-content: space-between; }
    button { height: 30px; padding: 0 14px; border: 0; border-radius: 999px; background: var(--hover-fill); color: var(--fg-2); font: 500 12.5px var(--font); cursor: pointer; }
    button.go { background: linear-gradient(var(--pri-top), var(--pri-bot)); color: var(--pri-fg); }
    button:disabled { opacity: 0.4; cursor: default; }
  `,
})
export class NavStepperPage {
  protected readonly versions: { name: string; label: string; variant: RuStepperVariant }[] = [
    { name: 'A', label: 'Dots and line', variant: 'line' },
    { name: 'B', label: 'Filling track', variant: 'track' },
    { name: 'C', label: 'Segment bars', variant: 'bars' },
  ];
  protected readonly steps = [
    { label: 'Account', text: 'Pick a name for the workspace.' },
    { label: 'Team', text: 'Invite the people you work with. You can skip this and do it later.' },
    { label: 'Plan', text: 'Choose a plan.' },
    { label: 'Done', text: 'All set.' },
  ];
}
