import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAutoSkeleton, RuCard, RuCardAction, RuCorner, RuMeta, RuSegmented, RuSlider, RuSlidingNumber, RuSwitch, RuToggle, RuWell, ruArrowUpRight, ruGitBranch, ruPlus } from '@reazndev/ruby-ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-card-page',
  imports: [LAY_IMPORTS, RuCard, RuCardAction, RuSlider, RuSlidingNumber, RuWell, RuMeta, RuSegmented, RuToggle, RuSwitch, RuAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Card" lede="A 20px panel with header, body and footer.">
      <sc-versions>
        <sc-version name="Recessed" label="default">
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

      </sc-versions>

      <sc-section title="Try it">
        <div class="tweak">
          <a ruCard class="link" href="#" [layer]="layer()" [interactive]="interactive()" [ruSkeleton]="loading()" (click)="$event.preventDefault()">
            <div ruCardHeader>Deploy <ru-icon class="push" [icon]="ruArrowUpRight" /></div>
            <span class="t">main → production</span>
            <span class="m">Build passed in 48s. 3 checks green.</span>
          </a>
          <div class="controls">
            <ru-segmented [value]="layer()" (valueChange)="layer.set($event ?? -1)" aria-label="layer">
              <button [ruToggle]="-1">Recessed</button>
              <button [ruToggle]="0">Ground</button>
            </ru-segmented>
            <ru-switch [(checked)]="interactive">Clickable</ru-switch>
            <ru-switch [(checked)]="loading">Loading</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="Corner action">
        <div class="tweak">
          <ru-card class="live" [notch]="corner()" [style.width.px]="width()">
            <div ruCardHeader>{{ long() ? 'Credits left on the shared workspace plan' : 'Credits' }}</div>
            <ru-sliding-number class="num" [value]="credits()" />
            <span class="s">Resets in 9 days</span>
            <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="ruPlus" aria-label="Add 250 credits" (click)="addCredits()"></button>
          </ru-card>
          <div class="controls">
            <ru-segmented [value]="corner()" (valueChange)="corner.set($event ?? 'top-right')" aria-label="notch">
              @for (c of corners; track c) {
                <button [ruToggle]="c">{{ c }}</button>
              }
            </ru-segmented>
            <ru-slider class="w" [(value)]="width" [min]="140" [max]="480" [step]="4" label="Width" />
            <ru-switch [(checked)]="long">Long title</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="Notch sizes">
        @for (s of sizes; track s.w) {
          <ru-card [style.width.px]="s.w" [style.height.px]="s.h">
            <div ruCardHeader>{{ s.w }} × {{ s.h }}</div>
            <button ruCardAction ruIconButton round variant="secondary" [size]="s.btn" [icon]="ruPlus" aria-label="Add"></button>
          </ru-card>
        }
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .push { margin-left: auto; }
      .t { line-height: 1.2; }
      .well { display: grid; gap: 2px; padding: 14px 16px; }
      .big { font-size: 28px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
      .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
      .live { max-width: 100%; }
      .w { width: 200px; }
      .num { font-size: 30px; font-weight: 650; letter-spacing: -0.03em; line-height: 1.15; }
      .link { width: min(100%, 300px); }
      .link:not(.ru-interactive) { cursor: default; }
    `,
  ],
})
export class LayCardPage {
  protected readonly corners: readonly RuCorner[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
  protected readonly sizes = [
    { w: 120, h: 80, btn: 'sm' as const },
    { w: 180, h: 110, btn: 'md' as const },
    { w: 260, h: 150, btn: 'lg' as const },
    { w: 360, h: 96, btn: 'md' as const },
  ];
  protected readonly corner = signal<RuCorner>('top-right');
  protected readonly width = signal(300);
  protected readonly long = signal(false);
  protected readonly credits = signal(12480);
  protected readonly ruPlus = ruPlus;
  protected readonly ruGitBranch = ruGitBranch;
  protected readonly ruArrowUpRight = ruArrowUpRight;
  protected readonly layer = signal<-1 | 0>(-1);
  protected readonly interactive = signal(true);
  protected readonly loading = signal(false);

  protected addCredits(): void {
    this.credits.update((credits) => credits + 250);
  }
}
