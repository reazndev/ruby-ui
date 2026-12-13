import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import { ScOnboardingChecklist, ScOnboardingLook, ScOnboardingStep } from '../blocks/onboarding-checklist';
import { SC_KIT } from '../../kit/kit';

const STEPS: ScOnboardingStep[] = [
  { id: 'project', title: 'Create a project', description: 'A home for the team’s issues.', action: 'Create project', done: true },
  { id: 'invite', title: 'Invite your team', description: 'Work moves faster together.', action: 'Invite people', done: false },
  { id: 'github', title: 'Connect GitHub', description: 'Link pull requests to issues.', action: 'Connect', done: false },
  { id: 'issue', title: 'Write your first issue', description: 'Press C anywhere to start one.', action: 'New issue', done: false },
  { id: 'labels', title: 'Set up labels', description: 'Sort issues by area and kind.', action: 'Add labels', done: false },
  { id: 'cycle', title: 'Plan a cycle', description: 'Two weeks of work, picked together.', action: 'Start cycle', done: false },
];

@Component({
  selector: 'sc-pat-onboarding-page',
  imports: [SC_KIT, ScOnboardingChecklist, RubyButton, RubySegmented, RubyToggle],
  styles: `.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Onboarding checklist" lede="First-use steps with progress.">
      <sc-section>
        <div class="controls">
          <ruby-segmented [value]="count()" (valueChange)="setCount($event)" aria-label="Steps">
            @for (n of counts; track n) {
              <button [rubyToggle]="n">{{ n }} {{ n === 1 ? "step" : "steps" }}</button>
            }
          </ruby-segmented>
          <button rubyButton variant="ghost" size="sm" [icon]="reset" (click)="restart()">Reset</button>
        </div>
        <sc-versions>
          @for (v of looks; track v.look; let i = $index) {
            <sc-version [name]="v.look" [label]="v.label">
              <app-onboarding-checklist [look]="v.look" [steps]="steps[i]()" (start)="complete(i, $event)" />
            </sc-version>
          }
        </sc-versions>
      </sc-section>
    </sc-page>
  `,
})
export class PatOnboardingPage {
  protected readonly reset = rubyRotateCcw;
  protected readonly looks: { look: ScOnboardingLook; label: string }[] = [
    { look: 'ring', label: 'Ring and next step, default' },
    { look: 'list', label: 'Checklist card' },
  ];
  protected readonly counts = [1, 4, 6];
  protected readonly count = signal(4);
  protected readonly steps = this.looks.map(() => signal(STEPS.slice(0, 4)));

  /** The demo finishes a step a moment after its action is pressed. */
  protected complete(i: number, step: ScOnboardingStep): void {
    setTimeout(() => this.steps[i].update((list) => list.map((s) => (s.id === step.id ? { ...s, done: true } : s))), 500);
  }

  protected setCount(n: unknown): void {
    if (typeof n !== "number") return;
    this.count.set(n);
    this.restart();
  }

  protected restart(): void {
    this.steps.forEach((s) => s.set(STEPS.slice(0, this.count())));
  }
}
