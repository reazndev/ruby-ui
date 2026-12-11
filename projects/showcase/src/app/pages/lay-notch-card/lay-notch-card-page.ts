import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuBento,
  RuBentoItem,
  RuCard,
  RuCardAction,
  RuCorner,
  RuSegmented,
  RuSlider,
  RuSlidingNumber,
  RuSwitch,
  RuToggle,
  ruArrowUpRight,
  ruPlus,
} from '@reazndev/ruby-ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-notch-card-page',
  imports: [LAY_IMPORTS, RuCard, RuCardAction, RuSlidingNumber, RuBento, RuBentoItem, RuSegmented, RuToggle, RuSlider, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Notch card" lede="The corner is cut around its button with an even gap.">
      <sc-section title="Corner add">
        <div class="tweak">
          <ru-card class="live" [notch]="corner()" [style.width.px]="width()">
            <div ruCardHeader>{{ long() ? 'Credits left on the shared workspace plan' : 'Credits' }}</div>
            <ru-sliding-number class="num" [value]="credits()" />
            <span class="s">Resets in 9 days</span>
            <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="ruPlus" aria-label="Add 250 credits" (click)="add(250)"></button>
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

      <sc-section title="Sizes">
        @for (s of sizes; track s.w) {
          <ru-card [style.width.px]="s.w" [style.height.px]="s.h">
            <div ruCardHeader>{{ s.w }} × {{ s.h }}</div>
            <button ruCardAction ruIconButton round variant="secondary" [size]="s.btn" [icon]="ruPlus" aria-label="Add"></button>
          </ru-card>
        }
      </sc-section>

      <sc-section title="In a bento">
        <ru-bento class="demo-wide">
          <ru-card ruBentoItem cols="2" rows="2">
            <div ruCardHeader>Projects</div>
            <span class="num">Ruby UI</span>
            <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="ruArrowUpRight" aria-label="Open projects"></button>
          </ru-card>
          <ru-card ruBentoItem cols="2" notch="bottom-right">
            <div ruCardHeader>Credits</div>
            <ru-sliding-number class="num" [value]="credits()" />
            <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="Add 1 credit" (click)="add(1)"></button>
          </ru-card>
          <ru-card ruBentoItem notch="top-left">
            <div ruCardHeader>Issues</div>
            <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="New issue"></button>
          </ru-card>
          <ru-card ruBentoItem notch="bottom-left">
            <div ruCardHeader>PRs</div>
            <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="New pull request"></button>
          </ru-card>
        </ru-bento>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
      .live { max-width: 100%; }
      .w { width: 200px; }
      .num { font-size: 30px; font-weight: 650; letter-spacing: -0.03em; line-height: 1.15; }
    `,
  ],
})
export class LayNotchCardPage {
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
  protected readonly ruArrowUpRight = ruArrowUpRight;

  protected add(n: number): void {
    this.credits.update((c) => c + n);
  }
}
