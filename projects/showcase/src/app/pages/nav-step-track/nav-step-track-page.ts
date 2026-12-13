import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuStepTrack, ruMinus, ruPlus } from '@reazndev/ruby-ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';
import { SETUP_STEPS, trackSteps } from './step-track-data';

@Component({
  selector: 'sc-nav-step-track-page',
  imports: [LAY_IMPORTS, RuStepTrack],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Step track" lede="Progress through steps that are tasks, not screens.">
      <div class="controls">
        <button ruIconButton round variant="secondary" [icon]="ruMinus" aria-label="Step back" (click)="step(-1)"></button>
        <button ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="Step forward" (click)="step(1)"></button>
      </div>
      <sc-versions>
        <sc-version name="track" label="Four steps · default">
          <div class="demo setup">
            <div class="row between"><span class="m">Set up your workspace</span><span class="s">{{ reached() }} of {{ total }}</span></div>
            <ru-step-track [steps]="steps()" aria-label="Setup steps" />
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
  protected readonly ruMinus = ruMinus;
  protected readonly ruPlus = ruPlus;

  protected step(by: number): void {
    this.done.set(Math.max(0, Math.min(this.total, this.done() + by)));
  }
}

