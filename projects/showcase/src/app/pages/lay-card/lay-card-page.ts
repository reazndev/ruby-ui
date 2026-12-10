import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAutoSkeleton, RuCard, RuMeta, RuSegmented, RuSwitch, RuToggle, RuWell, ruArrowUpRight, ruGitBranch } from '@reazndev/ruby-ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-card-page',
  imports: [LAY_IMPORTS, RuCard, RuWell, RuMeta, RuSegmented, RuToggle, RuSwitch, RuAutoSkeleton],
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

        <sc-version name="Ground" label='layer="0"'>
          <ru-card class="demo" layer="0">
            <div ruCardHeader>Usage <span class="push s">This month</span></div>
            <div ruWell class="well">
              <span class="big">12,480</span>
              <span class="s">of 20,000 credits</span>
            </div>
          </ru-card>
        </sc-version>

        <sc-version name="Field" label='layer="-1"'>
          <ru-card class="demo" layer="-1">
            <div ruCardHeader>Draft</div>
            <span class="t">Release notes</span>
            <span class="m">Not published yet. Last edited 20 min ago.</span>
          </ru-card>
        </sc-version>
      </sc-versions>

      <sc-section title="Try it">
        <div class="tweak">
          <a ruCard class="link" href="#" [layer]="layer()" [interactive]="interactive()" [ruSkeleton]="loading()" (click)="$event.preventDefault()">
            <div ruCardHeader>Deploy <ru-icon class="push" [icon]="ruArrowUpRight" /></div>
            <span class="t">main → production</span>
            <span class="m">Build passed in 48s. 3 checks green.</span>
          </a>
          <div class="controls">
            <ru-segmented [value]="layer()" (valueChange)="layer.set($event ?? 1)" aria-label="layer">
              <button [ruToggle]="1">Raised</button>
              <button [ruToggle]="0">Ground</button>
              <button [ruToggle]="-1">Field</button>
            </ru-segmented>
            <ru-switch [(checked)]="interactive">Clickable</ru-switch>
            <ru-switch [(checked)]="loading">Loading</ru-switch>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .push { margin-left: auto; }
      .well { display: grid; gap: 2px; padding: 14px 16px; }
      .big { font-size: 28px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
      .tweak { display: flex; flex-direction: column; gap: 16px; }
      .link { width: min(100%, 300px); }
      .link:not(.ru-interactive) { cursor: default; }
    `,
  ],
})
export class LayCardPage {
  protected readonly ruGitBranch = ruGitBranch;
  protected readonly ruArrowUpRight = ruArrowUpRight;
  protected readonly layer = signal<-1 | 0 | 1>(1);
  protected readonly interactive = signal(true);
  protected readonly loading = signal(false);
}
