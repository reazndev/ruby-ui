import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyTextShimmer } from '@reazndev/ruby-ui/effects';
import { rubySparkles } from '@reazndev/ruby-ui/icons';
import { FX_IMPORTS } from '../fx-shared/fx';

@Component({
  selector: 'sc-fx-text-shimmer-page',
  imports: [FX_IMPORTS, RubyTextShimmer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Text shimmer" lede="For labels that are still working.">
      <sc-section>
        <div class="demo">
          <span class="status"><ruby-icon class="fx-muted" [icon]="rubySparkles" /><span rubyTextShimmer>Thinking</span></span>
          <div class="fx-card" rubyShape rubyLayer="-1">
            <span rubyTextShimmer>Searching 14 files for "useShape"…</span>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .demo { display: flex; flex-direction: column; align-items: center; gap: 24px; }
      .status { display: inline-flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 500; }
    `,
  ],
})
export class FxTextShimmerPage {
  protected readonly rubySparkles = rubySparkles;
}
