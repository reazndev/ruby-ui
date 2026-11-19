import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCard, RuCardAction, RuMeta, RuWell, ruArrowUpRight, ruGitBranch, ruMoreHorizontal, ruPlus } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-card-page',
  imports: [LAY_IMPORTS, RuCard, RuCardAction, RuWell, RuMeta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Card" lede="A 20px panel with header, body and footer.">
      <sc-versions>
        <sc-version name="A" label="Raised card">
          <ru-card class="demo">
            <div ruCardHeader><ru-icon [icon]="ruGitBranch" /> Deploy</div>
            <span class="t">main → production</span>
            <span class="m">Build passed in 48s. 3 checks green.</span>
            <div ruCardFooter>
              <ru-meta><span>2h ago</span><span>a1f9c2e</span></ru-meta>
            </div>
          </ru-card>
        </sc-version>

        <sc-version name="B" label="Ground with well">
          <ru-card class="demo" layer="0">
            <div ruCardHeader>Usage <span class="push s">This month</span></div>
            <div ruWell class="well">
              <span class="big">12,480</span>
              <span class="s">of 20,000 credits</span>
            </div>
          </ru-card>
        </sc-version>

        <sc-version name="C" label="Notched action">
          <ru-card class="demo">
            <div ruCardHeader>Team</div>
            <span class="t">Design system</span>
            <span class="m">Six people, two open reviews.</span>
            <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="ruPlus" aria-label="Invite"></button>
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

      <sc-section title="Corners">
        @for (c of corners; track c) {
          <ru-card class="corner" [notch]="c">
            <div ruCardHeader>{{ c }}</div>
            <button ruCardAction ruIconButton round variant="secondary" [icon]="ruMore" aria-label="More"></button>
          </ru-card>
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
      .corner { width: min(100%, 200px); height: 120px; }
      .corner [ruCardHeader] { font-size: 12px; }
    `,
  ],
})
export class LayCardPage {
  protected readonly corners = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
  protected readonly ruGitBranch = ruGitBranch;
  protected readonly ruPlus = ruPlus;
  protected readonly ruArrowUpRight = ruArrowUpRight;
  protected readonly ruMore = ruMoreHorizontal;
}
