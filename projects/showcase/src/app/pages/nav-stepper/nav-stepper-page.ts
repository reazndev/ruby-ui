import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyStepperImports } from '@reazndev/ruby-ui/navigation';
import { SC_KIT } from '@showcase/kit/kit';
import { TEAM } from '@showcase/pages/demo-people';

@Component({
  selector: 'sc-nav-stepper-page',
  imports: [SC_KIT, RubyStepperImports, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Stepper"
      lede="Steps of a flow; each groove fills as you go."
    >
      <sc-section title="With Back and Continue">
        <ruby-stepper
          #s
          id="flow"
          (finish)="s.reset()"
        >
          @for (step of steps; track step.label) {
            <ruby-step [label]="step.label">
              <p>{{ step.text }}</p>
              @for (row of step.rows; track row) {
                <p class="row">{{ row }}</p>
              }
            </ruby-step>
          }
        </ruby-stepper>
      </sc-section>
      <sc-section title="Without controls">
        <ng-container *rubyLazy>
          <ruby-stepper controls="false">
            @for (step of steps; track step.label) {
              <ruby-step [label]="step.label"
                ><p>{{ step.text }}</p></ruby-step
              >
            }
          </ruby-stepper>
        </ng-container>
      </sc-section>
      <sc-section title="Linear">
        <ng-container *rubyLazy>
          <ruby-stepper linear>
            @for (step of steps; track step.label) {
              <ruby-step [label]="step.label"
                ><p>{{ step.text }}</p></ruby-step
              >
            }
          </ruby-stepper>
        </ng-container>
      </sc-section>
      <sc-section title="Custom labels">
        <ng-container *rubyLazy>
          <ruby-stepper
            backLabel="Previous"
            nextLabel="Next"
            finishLabel="Deploy"
          >
            @for (step of steps; track step.label) {
              <ruby-step [label]="step.label"
                ><p>{{ step.text }}</p></ruby-step
              >
            }
          </ruby-stepper>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          showControls: showControls(),
          linear: linear(),
          current: current(),
          editable: editable(),
          optional: optional(),
          completed: completed(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="showControls">Controls</ruby-switch>
          <ruby-switch [(checked)]="linear">Linear</ruby-switch>
          @if (linear()) {
            <ruby-switch [(checked)]="completed">Completed</ruby-switch>
            <ruby-switch [(checked)]="optional">Optional</ruby-switch>
          }
          <ruby-switch [(checked)]="editable">Editable</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-stepper
            [controls]="showControls()"
            [linear]="linear()"
            [(selectedIndex)]="current"
          >
            @for (step of steps; track step.label) {
              <ruby-step
                [label]="step.label"
                [editable]="editable()"
                [optional]="optional()"
                [completed]="completed()"
                ><p>{{ step.text }}</p></ruby-step
              >
            }
          </ruby-stepper>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    ruby-stepper {
      width: 100%;
      max-width: 520px;
    }
    p {
      margin: 0;
      padding: 4px 2px;
      color: var(--fg-2);
      font-size: 13px;
    }
    .row {
      padding: 8px 2px;
      border-top: 1px solid var(--row-line);
    }
  `,
})
export class NavStepperPage {
  protected readonly showControls = signal(true);
  protected readonly linear = signal(false);
  /** Moved by the stepper; bound so the code follows the current step. */
  protected readonly current = signal(0);
  protected readonly editable = signal(true);
  protected readonly optional = signal(false);
  protected readonly completed = signal(false);
  protected readonly steps = [
    { label: 'Account', text: 'Pick a name for the workspace.', rows: [] },
    {
      label: 'Team',
      text: 'Invite the people you work with.',
      rows: TEAM.slice(0, 6).map((p) => p.name),
    },
    { label: 'Plan', text: 'Choose a plan that fits.', rows: [] },
    { label: 'Review', text: 'Check the details and finish.', rows: [] },
  ];
}
