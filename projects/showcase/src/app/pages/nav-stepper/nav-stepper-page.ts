import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyStepperImports } from '@reazndev/ruby-ui/navigation';
import { TEAM } from '../demo-people';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-stepper-page',
  imports: [SC_KIT, RubyStepperImports, RubySegmented, RubySwitch, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Stepper" lede="Steps of a flow; each groove fills as you go.">
      <sc-section title="With Back and Continue">
        <div class="controls">
          <ruby-switch [(checked)]="showControls">Controls</ruby-switch>
          <ruby-switch [(checked)]="linear">Linear</ruby-switch>
          <ruby-segmented [value]="labelSet()" (valueChange)="pickLabels($event)" aria-label="Button labels">
            <button rubyToggle="default">Continue / Finish</button>
            <button rubyToggle="deploy">Next / Deploy</button>
          </ruby-segmented>
        </div>
        <ruby-stepper
          #s
          id="flow"
          [controls]="showControls()"
          [linear]="linear()"
          [backLabel]="labels().back"
          [nextLabel]="labels().next"
          [finishLabel]="labels().finish"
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
        <ruby-stepper controls="false">
          @for (step of steps; track step.label) {
            <ruby-step [label]="step.label"><p>{{ step.text }}</p></ruby-step>
          }
        </ruby-stepper>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }
    ruby-stepper { width: 100%; max-width: 520px; }
    p { margin: 0; padding: 4px 2px; color: var(--fg-2); font-size: 13px; }
    .row { padding: 8px 2px; border-top: 1px solid var(--row-line); }
  `,
})
export class NavStepperPage {
  protected readonly showControls = signal(true);
  protected readonly linear = signal(false);
  protected readonly labelSet = signal<'default' | 'deploy'>('default');
  protected readonly labels = computed(() =>
    this.labelSet() === 'deploy'
      ? { back: 'Previous', next: 'Next', finish: 'Deploy' }
      : { back: 'Back', next: 'Continue', finish: 'Finish' },
  );
  protected readonly steps = [
    { label: 'Account', text: 'Pick a name for the workspace.', rows: [] },
    { label: 'Team', text: 'Invite the people you work with.', rows: TEAM.slice(0, 6).map((p) => p.name) },
    { label: 'Plan', text: 'Choose a plan that fits.', rows: [] },
    { label: 'Review', text: 'Check the details and finish.', rows: [] },
  ];

  protected pickLabels(v: string | null): void {
    if (v === 'default' || v === 'deploy') this.labelSet.set(v);
  }
}
