import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuImage, RuLayer, RuMarquee, RuShape, ruBox, ruLayers, ruPalette, ruSparkles, ruType, ruZap } from '@ruby/ui';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-marquee-page',
  imports: [MEDIA_IMPORTS, RuMarquee, RuImage, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Marquee" lede="A looping row. Point at it to ease it to a stop; at Instant it holds still.">
      <sc-versions>
        <sc-version name="A" label="Logo strip">
          <ru-marquee class="wide" speed="36">
            @for (l of logos; track l.word) {
              <span class="logo"><ru-icon [icon]="l.icon" />{{ l.word }}</span>
            }
          </ru-marquee>
        </sc-version>
        <sc-version name="B" label="Card rail">
          <div class="rows">
            <ru-marquee class="wide rail" speed="28">
              @for (c of covers; track c.src) {
                <ru-image class="card" [lazy]="false" [src]="c.src" [placeholder]="c.lqip" [alt]="c.alt" ratio="4/3" />
              }
            </ru-marquee>
            <ru-marquee class="wide rail" speed="28" reverse>
              @for (c of covers.slice().reverse(); track c.src) {
                <ru-image class="card" [lazy]="false" [src]="c.src" [placeholder]="c.lqip" [alt]="c.alt" ratio="4/3" />
              }
            </ru-marquee>
          </div>
        </sc-version>
        <sc-version name="C" label="Ticker tray">
          <div class="tray" ruShape ruLayer="-2">
            <ru-marquee class="wide ticker" speed="44">
              @for (t of ticks; track t.label) {
                <span class="tick"><i [style.background]="t.color"></i>{{ t.label }}<b>{{ t.value }}</b></span>
              }
            </ru-marquee>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .wide { width: 100%; }
      .logo { display: inline-flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 650; letter-spacing: -0.01em; color: var(--fg-3); white-space: nowrap; }
      .logo ru-icon { font-size: 20px; }
      .rows { display: flex; flex-direction: column; gap: 10px; width: 100%; }
      .rail { --marquee-gap: 10px; --marquee-fade: 32px; }
      .card { width: 116px; --r-card: 14px; }
      .tray { width: 100%; padding: 8px 0; border-radius: var(--r); }
      .ticker { --marquee-gap: 22px; --marquee-fade: 28px; }
      .tick { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; color: var(--fg-2); white-space: nowrap; }
      .tick i { width: 6px; height: 6px; border-radius: 50%; }
      .tick b { font-weight: 600; color: var(--fg); font-variant-numeric: tabular-nums; }
    `,
  ],
})
export class MediaMarqueePage {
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
