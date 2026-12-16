import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLogoStrip, RubyQuotes } from '@reazndev/ruby-ui/blocks';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyImage, RubyMarquee } from '@reazndev/ruby-ui/media';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { LOGOS, QUOTES } from '../blk-shared/blk-data';
import { pickOptions } from '../pixel-shared/pixel-shared';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-marquee-page',
  imports: [MEDIA_IMPORTS, RubyLogoStrip, RubyQuotes, RubyMarquee, RubyImage, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Marquee" lede="A looping row. Point at it to ease it to a stop; at Instant it holds still.">
      <sc-section title="Logo strip">
        <ruby-logo-strip class="wide" eyebrow="Trusted by teams at" [logos]="logos" />
      </sc-section>

      <sc-section title="Logo strip, aside">
        <ng-container *rubyLazy>
          <ruby-logo-strip
            class="wide"
            eyebrow="Trusted by teams at"
            layout="aside"
            align="start"
            [logos]="logos" />
        </ng-container>
      </sc-section>

      <sc-section title="Quotes">
        <ng-container *rubyLazy>
          <ruby-quotes class="wide" heading="Teams ship with it" [quotes]="quotes" />
        </ng-container>
      </sc-section>

      <sc-section title="Quotes, aside">
        <ng-container *rubyLazy>
          <ruby-quotes
            class="wide"
            heading="Teams ship with it"
            layout="aside"
            align="start"
            [quotes]="quotes" />
        </ng-container>
      </sc-section>

      <sc-versions>
        <ng-container *rubyLazy>
          <sc-version name="rail" label="Card rail">
            <div class="rows">
              <ruby-marquee class="wide" look="rail" [speed]="28">
                @for (c of covers; track c.src) {
                  <ruby-image
                    class="card"
                    [lazy]="false"
                    [src]="c.src"
                    [alt]="c.alt"
                    ratio="4/3" />
                }
              </ruby-marquee>
              <ruby-marquee
                class="wide"
                look="rail"
                [speed]="28"
                reverse>
                @for (c of covers.slice().reverse(); track c.src) {
                  <ruby-image
                    class="card"
                    [lazy]="false"
                    [src]="c.src"
                    [alt]="c.alt"
                    ratio="4/3" />
                }
              </ruby-marquee>
            </div>
          </sc-version>
          <sc-version name="tray" label="Ticker tray">
            <ruby-marquee class="wide" look="tray" [speed]="44">
              @for (t of ticks; track t.label) {
                <span class="tick"><i [style.background]="t.color"></i>{{ t.label }}<b>{{ t.value }}</b></span>
              }
            </ruby-marquee>
          </sc-version>
        </ng-container>
      </sc-versions>

      <sc-section title="Reverse">
        <ng-container *rubyLazy>
          <ruby-marquee class="wide" look="tray" reverse>
            @for (t of ticks; track t.label) {
              <span class="tick"><i [style.background]="t.color"></i>{{ t.label }}<b>{{ t.value }}</b></span>
            }
          </ruby-marquee>
        </ng-container>
      </sc-section>

      <sc-section title="Slow">
        <ng-container *rubyLazy>
          <ruby-marquee class="wide" look="tray" [speed]="15">
            @for (t of ticks; track t.label) {
              <span class="tick"><i [style.background]="t.color"></i>{{ t.label }}<b>{{ t.value }}</b></span>
            }
          </ruby-marquee>
        </ng-container>
      </sc-section>

      <sc-section title="Fast">
        <ng-container *rubyLazy>
          <ruby-marquee class="wide" look="tray" [speed]="100">
            @for (t of ticks; track t.label) {
              <span class="tick"><i [style.background]="t.color"></i>{{ t.label }}<b>{{ t.value }}</b></span>
            }
          </ruby-marquee>
        </ng-container>
      </sc-section>

      <sc-section title="Playground" [values]="{ look: look(), speed: speed(), reverse: reverse() }">
        <div *rubyLazy class="controls">
          <label class="ctrl">Look <ruby-select
            [options]="lookOptions"
            [value]="look()"
            (valueChange)="look.set($event ?? 'strip')"
            aria-label="Look" /></label>
          <label class="ctrl">Speed <ruby-select
            [options]="speedOptions"
            [value]="speed()"
            (valueChange)="speed.set($event ?? 40)"
            aria-label="Speed" /></label>
          <ruby-switch [(checked)]="reverse">Reverse</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-marquee
            class="wide"
            [look]="look()"
            [speed]="speed()"
            [reverse]="reverse()">
            @for (t of ticks; track t.label) {
              <span class="tick"><i [style.background]="t.color"></i>{{ t.label }}<b>{{ t.value }}</b></span>
            }
          </ruby-marquee>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .wide { width: 100%; }
      .controls { display: flex; flex-wrap: wrap; gap: 8px; }
      .rows { display: flex; flex-direction: column; gap: 10px; width: 100%; }
      .card { width: 116px; --r-card: 14px; }
      .tick { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; color: var(--fg-2); white-space: nowrap; }
      .tick i { width: 6px; height: 6px; border-radius: 50%; }
      .tick b { font-weight: 600; color: var(--fg); font-variant-numeric: tabular-nums; }
    `,
  ],
})
export class MediaMarqueePage {
  protected readonly look = signal<'strip' | 'rail' | 'tray'>('strip');
  protected readonly speed = signal(40);
  protected readonly lookOptions = pickOptions<'strip' | 'rail' | 'tray'>(['strip', 'rail', 'tray']);
  protected readonly speedOptions = [15, 40, 100].map((value) => ({ value, label: String(value) }));
  protected readonly reverse = signal(false);
  protected readonly covers = COVERS;
  protected readonly logos = LOGOS;
  protected readonly quotes = QUOTES;
  protected readonly ticks = [
    { label: 'Build', value: '1.2s', color: 'var(--success)' },
    { label: 'Bundle', value: '48 kB', color: 'var(--info)' },
    { label: 'Tests', value: '312', color: 'var(--success)' },
    { label: 'Queue', value: '3', color: 'var(--warning)' },
    { label: 'Errors', value: '0', color: 'var(--danger)' },
  ];
}
