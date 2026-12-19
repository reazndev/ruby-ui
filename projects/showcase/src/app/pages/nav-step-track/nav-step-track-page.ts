import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyStepTrack } from '@reazndev/ruby-ui/navigation';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';

import { trackSteps } from './step-track-data';

@Component({
  selector: 'sc-nav-step-track-page',
  imports: [LAY_IMPORTS, RubyStepTrack],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Step track"
      lede="Progress through steps that are tasks, not screens."
    >
      <sc-section title="Just started">
        <div class="demo setup">
          <div class="row between"
            ><span class="m">Set up your workspace</span><span class="s">1 of 4</span></div
          >
          <ruby-step-track
            [steps]="started"
            aria-label="Setup steps"
          />
        </div>
      </sc-section>
      <sc-section title="In progress">
        <ng-container *rubyLazy>
          <div class="demo setup">
            <div class="row between"
              ><span class="m">Set up your workspace</span><span class="s">2 of 4</span></div
            >
            <ruby-step-track
              [steps]="halfway"
              aria-label="Setup steps"
            />
          </div>
        </ng-container>
      </sc-section>
      <sc-section title="Almost done">
        <ng-container *rubyLazy>
          <div class="demo setup">
            <div class="row between"
              ><span class="m">Set up your workspace</span><span class="s">4 of 4</span></div
            >
            <ruby-step-track
              [steps]="last"
              aria-label="Setup steps"
            />
          </div>
        </ng-container>
      </sc-section>
      <sc-section title="Complete">
        <ng-container *rubyLazy>
          <div class="demo setup">
            <div class="row between"
              ><span class="m">Set up your workspace</span><span class="s">4 of 4</span></div
            >
            <ruby-step-track
              [steps]="complete"
              aria-label="Setup steps"
            />
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .setup {
        display: grid;
        gap: 12px;
      }
      .between {
        justify-content: space-between;
      }
    `,
  ],
})
export class NavStepTrackPage {
  protected readonly started = trackSteps(0);
  protected readonly halfway = trackSteps(1);
  protected readonly last = trackSteps(3);
  protected readonly complete = trackSteps(4);
}
