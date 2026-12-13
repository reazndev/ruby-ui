import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { rubyMinus, rubyPlus } from '@reazndev/ruby-ui/icons';
import { RubyStepTrack } from '@reazndev/ruby-ui/navigation';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';
import { SETUP_STEPS, trackSteps } from './step-track-data';

@Component({
  selector: 'sc-nav-step-track-page',
  imports: [LAY_IMPORTS, RubyStepTrack],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Step track" lede="Progress through steps that are tasks, not screens.">
      <div class="controls">
        <button rubyIconButton round variant="secondary" [icon]="rubyMinus" aria-label="Step back" (click)="step(-1)"></button>
        <button rubyIconButton round variant="secondary" [icon]="rubyPlus" aria-label="Step forward" (click)="step(1)"></button>
      </div>
      <sc-versions>
        <sc-version name="track" label="Four steps · default">
          <div class="demo setup">
            <div class="row between"><span class="m">Set up your workspace</span><span class="s">{{ reached() }} of {{ total }}</span></div>
            <ruby-step-track [steps]="steps()" aria-label="Setup steps" />
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.setup { display: grid; gap: 12px; } .between { justify-content: space-between; }`],
})
export class NavStepTrackPage {
  protected readonly total = SETUP_STEPS.length;
  /** Steps finished so far; the next one is in progress. */
  protected readonly done = signal(1);
  /** Done and current grooves both fill, so the count names the step in progress. */
  protected readonly reached = computed(() => Math.min(this.done() + 1, this.total));
  protected readonly steps = computed(() => trackSteps(this.done()));
  protected readonly rubyMinus = rubyMinus;
  protected readonly rubyPlus = rubyPlus;

  protected step(by: number): void {
    this.done.set(Math.max(0, Math.min(this.total, this.done() + by)));
  }
}

