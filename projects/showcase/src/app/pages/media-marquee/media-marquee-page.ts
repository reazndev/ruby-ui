import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyBlockAlign, RubyBlockLayout, RubyLogoStrip, RubyQuotes } from '@reazndev/ruby-ui/blocks';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyImage, RubyMarquee } from '@reazndev/ruby-ui/media';
import { LOGOS, QUOTES } from '../blk-shared/blk-data';
import { ScBlockSettings } from '../blk-shared/blk-settings';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-marquee-page',
  imports: [MEDIA_IMPORTS, RubyLogoStrip, RubyQuotes, ScBlockSettings, RubyMarquee, RubyImage, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Marquee" lede="A looping row. Point at it to ease it to a stop; at Instant it holds still.">
      <div class="controls">
        <ruby-segmented [value]="pace()" (valueChange)="pace.set($event ?? 1)" aria-label="Speed">
          <button [rubyToggle]="0.5">Slow</button>
          <button [rubyToggle]="1">Normal</button>
          <button [rubyToggle]="2">Fast</button>
        </ruby-segmented>
      </div>
      <sc-block-settings [(layout)]="layout" [(align)]="align" />
      <ruby-logo-strip eyebrow="Trusted by teams at" [layout]="layout()" [align]="align()" [speed]="36 * pace()" [logos]="logos" />
      <ruby-quotes heading="Teams ship with it" [layout]="layout()" [align]="align()" [speed]="28 * pace()" [quotes]="quotes" />
      <ruby-switch class="reverse" [(checked)]="reverse">Reverse rails and ticker</ruby-switch>
      <sc-versions>
        <sc-version name="rail" label="Card rail">
          <div class="rows">
            <ruby-marquee class="wide" look="rail" [speed]="28 * pace()" [reverse]="reverse()">
              @for (c of covers; track c.src) {
                <ruby-image class="card" [lazy]="false" [src]="c.src" [alt]="c.alt" ratio="4/3" />
              }
            </ruby-marquee>
            <ruby-marquee class="wide" look="rail" [speed]="28 * pace()" [reverse]="!reverse()">
              @for (c of covers.slice().reverse(); track c.src) {
                <ruby-image class="card" [lazy]="false" [src]="c.src" [alt]="c.alt" ratio="4/3" />
              }
            </ruby-marquee>
          </div>
        </sc-version>
        <sc-version name="tray" label="Ticker tray">
          <ruby-marquee class="wide" look="tray" [speed]="44 * pace()" [reverse]="reverse()">
            @for (t of ticks; track t.label) {
              <span class="tick"><i [style.background]="t.color"></i>{{ t.label }}<b>{{ t.value }}</b></span>
            }
          </ruby-marquee>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .wide { width: 100%; }
      .reverse { align-self: flex-start; }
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
  protected readonly logos = LOGOS;
  protected readonly quotes = QUOTES;
  protected readonly layout = signal<RubyBlockLayout>('stacked');
  protected readonly align = signal<RubyBlockAlign>('center');
  protected readonly ticks = [
    { label: 'Build', value: '1.2s', color: 'var(--success)' },
    { label: 'Bundle', value: '48 kB', color: 'var(--info)' },
    { label: 'Tests', value: '312', color: 'var(--success)' },
    { label: 'Queue', value: '3', color: 'var(--warning)' },
    { label: 'Errors', value: '0', color: 'var(--danger)' },
  ];
}
