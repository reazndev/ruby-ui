import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuTextShimmer, ruSparkles } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

@Component({
  selector: 'sc-fx-text-shimmer-page',
  imports: [FX_IMPORTS, RuTextShimmer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Text shimmer" lede="For labels that are still working.">
      <sc-versions>
        @for (v of versions; track v.variant) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="demo">
              <span class="status"><ru-icon class="fx-muted" [icon]="ruSparkles" /><span [ruTextShimmer]="v.variant">Thinking</span></span>
              <div class="fx-card" ruShape ruLayer="1">
                <span [ruTextShimmer]="v.variant">Searching 14 files for "useShape"…</span>
              </div>
            </div>
          </sc-version>
        }
      </sc-versions>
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
  protected readonly ruSparkles = ruSparkles;
  protected readonly versions = [
    { name: 'A', label: 'Soft sweep', variant: 'sweep' },
    { name: 'B', label: 'Ruby glint', variant: 'glint' },
    { name: 'C', label: 'Breathe', variant: 'breathe' },
  ] as const;
}
