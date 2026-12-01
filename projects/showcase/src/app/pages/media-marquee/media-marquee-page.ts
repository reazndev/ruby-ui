import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuImage, RuMarquee, RuSegmented, RuSwitch, RuToggle, ruBox, ruLayers, ruPalette, ruSparkles, ruType, ruZap } from '@reazndev/ruby-ui';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-marquee-page',
  imports: [MEDIA_IMPORTS, RuMarquee, RuImage, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Marquee" lede="A looping row. Point at it to ease it to a stop; at Instant it holds still.">
      <div class="controls">
        <ru-segmented [value]="pace()" (valueChange)="pace.set($event ?? 1)" aria-label="Speed">
          <button [ruToggle]="0.5">Slow</button>
          <button [ruToggle]="1">Normal</button>
          <button [ruToggle]="2">Fast</button>
        </ru-segmented>
        <ru-switch [(checked)]="reverse">Reverse</ru-switch>
      </div>
      <sc-versions>
        <sc-version name="strip" label="Logo strip (default)">
          <ru-marquee class="wide" [speed]="36 * pace()" [reverse]="reverse()">
            @for (l of logos; track l.word) {
              <span class="logo"><ru-icon [icon]="l.icon" />{{ l.word }}</span>
            }
          </ru-marquee>
        </sc-version>
        <sc-version name="rail" label="Card rail">
          <div class="rows">
            <ru-marquee class="wide" look="rail" [speed]="28 * pace()" [reverse]="reverse()">
              @for (c of covers; track c.src) {
                <ru-image class="card" [lazy]="false" [src]="c.src" [alt]="c.alt" ratio="4/3" />
              }
            </ru-marquee>
            <ru-marquee class="wide" look="rail" [speed]="28 * pace()" [reverse]="!reverse()">
              @for (c of covers.slice().reverse(); track c.src) {
                <ru-image class="card" [lazy]="false" [src]="c.src" [alt]="c.alt" ratio="4/3" />
              }
            </ru-marquee>
          </div>
        </sc-version>
        <sc-version name="tray" label="Ticker tray">
          <ru-marquee class="wide" look="tray" [speed]="44 * pace()" [reverse]="reverse()">
            @for (t of ticks; track t.label) {
              <span class="tick"><i [style.background]="t.color"></i>{{ t.label }}<b>{{ t.value }}</b></span>
            }
          </ru-marquee>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .wide { width: 100%; }
      .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
      .logo { display: inline-flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 650; letter-spacing: -0.01em; color: var(--fg-3); white-space: nowrap; }
      .logo ru-icon { font-size: 20px; }
      .rows { display: flex; flex-direction: column; gap: 10px; width: 100%; }
      .card { width: 116px; --r-card: 14px; }
      .tick { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; color: var(--fg-2); white-space: nowrap; }
      .tick i { width: 6px; height: 6px; border-radius: 50%; }
      .tick b { font-weight: 600; color: var(--fg); font-variant-numeric: tabular-nums; }
    `,
  ],
})
export class MediaMarqueePage {
  protected readonly pace = signal(1);
  protected readonly reverse = signal(false);
  protected readonly covers = COVERS;
  protected readonly logos = [
    { icon: ruBox, word: 'Shapes' },
    { icon: ruZap, word: 'Motion' },
    { icon: ruLayers, word: 'Layers' },
    { icon: ruPalette, word: 'Tokens' },
    { icon: ruType, word: 'Figtree' },
    { icon: ruSparkles, word: 'Effects' },
  ];
  protected readonly ticks = [
    { label: 'Build', value: '1.2s', color: 'var(--success)' },
    { label: 'Bundle', value: '48 kB', color: 'var(--info)' },
    { label: 'Tests', value: '312', color: 'var(--success)' },
    { label: 'Queue', value: '3', color: 'var(--warning)' },
    { label: 'Errors', value: '0', color: 'var(--danger)' },
  ];
}
