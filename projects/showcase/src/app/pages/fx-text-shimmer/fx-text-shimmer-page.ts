import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyTextShimmer } from '@reazndev/ruby-ui/effects';
import { rubySparkles } from '@reazndev/ruby-ui/icons';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';

@Component({
  selector: 'sc-fx-text-shimmer-page',
  imports: [FX_IMPORTS, RubyTextShimmer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Text shimmer"
      lede="For labels that are still working."
    >
      <sc-section title="Label">
        <span class="status"
          ><ruby-icon
            class="fx-muted"
            [icon]="rubySparkles"
          /><span rubyTextShimmer>Thinking</span></span
        >
      </sc-section>

      <sc-section title="In a card">
        <ng-container *rubyLazy>
          <div
            class="fx-card"
            rubyShape
            rubyLayer="-1"
          >
            <span rubyTextShimmer>Searching 14 files for "useShape"…</span>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .status {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 15px;
        font-weight: 500;
      }
    `,
  ],
})
export class FxTextShimmerPage {
  protected readonly rubySparkles = rubySparkles;
}
