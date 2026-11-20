import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCard, RuMeta, RuWell, ruArrowUpRight, ruGitBranch } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-card-page',
  imports: [LAY_IMPORTS, RuCard, RuWell, RuMeta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Card" lede="A 20px panel with header, body and footer.">
      <sc-versions>
        <sc-version name="Raised" label="default">
          <ru-card class="demo">
            <div ruCardHeader><ru-icon [icon]="ruGitBranch" /> Deploy</div>
            <span class="t">main → production</span>
            <span class="m">Build passed in 48s. 3 checks green.</span>
            <div ruCardFooter>
              <ru-meta><span>2h ago</span><span>a1f9c2e</span></ru-meta>
            </div>
          </ru-card>
        </sc-version>

        <sc-version name="Ground" label="layer=0">
          <ru-card class="demo" layer="0">
            <div ruCardHeader>Usage <span class="push s">This month</span></div>
            <div ruWell class="well">
              <span class="big">12,480</span>
              <span class="s">of 20,000 credits</span>
            </div>
          </ru-card>
        </sc-version>
      </sc-versions>

      <sc-section title="Clickable">
        @for (layer of [1, 0]; track layer) {
          <a ruCard interactive [layer]="layer" class="link" href="#" (click)="$event.preventDefault()">
            <div ruCardHeader>{{ layer ? 'Raised' : 'Ground' }} <ru-icon class="push" [icon]="ruArrowUpRight" /></div>
            <span class="m">Hover sinks, press goes down.</span>
          </a>
        }
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .push { margin-left: auto; }
      .well { display: grid; gap: 2px; padding: 14px 16px; }
      .big { font-size: 28px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
      .link { width: min(100%, 240px); }
    `,
  ],
})
export class LayCardPage {
  protected readonly ruGitBranch = ruGitBranch;
  protected readonly ruArrowUpRight = ruArrowUpRight;
}
