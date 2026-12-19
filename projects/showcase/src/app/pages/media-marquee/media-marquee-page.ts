import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLogoStrip, RubyQuotes } from '@reazndev/ruby-ui/blocks';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyImage, RubyMarquee } from '@reazndev/ruby-ui/media';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { LOGOS, QUOTES } from '@showcase/pages/blk-shared/blk-data';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES } from '@showcase/pages/media-shared/media';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-media-marquee-page',
  imports: [
    MEDIA_IMPORTS,
    RubyLogoStrip,
    RubyQuotes,
    RubyMarquee,
    RubyImage,
    RubySwitch,
    RubySelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Marquee"
      lede="A looping row. Point at it to ease it to a stop; at Instant it holds still."
    >
      <sc-section title="Logo strip">
        <ruby-logo-strip
          class="wide"
          eyebrow="Trusted by teams at"
          [logos]="logos"
        />
      </sc-section>

      <sc-section title="Quotes">
        <ng-container *rubyLazy>
          <ruby-quotes
            class="wide"
            heading="Teams ship with it"
            [quotes]="quotes"
            equalHeight
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ look: look(), speed: speed(), reverse: reverse() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'strip')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >Speed
            <ruby-select
              [options]="speedOptions"
              [value]="speed()"
              (valueChange)="speed.set($event ?? 40)"
              aria-label="Speed"
          /></label>
          <ruby-switch [(checked)]="reverse">Reverse</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-marquee
            class="wide"
            [look]="look()"
            [speed]="speed()"
            [reverse]="reverse()"
          >
            @for (c of covers; track c.src) {
              <ruby-image
                class="card"
                [lazy]="false"
                [src]="c.src"
                [alt]="c.alt"
                ratio="4/3"
              />
            }
          </ruby-marquee>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .wide {
        width: 100%;
      }
      .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .card {
        width: 116px;
        --r-card: 14px;
      }
    `,
  ],
})
export class MediaMarqueePage {
  protected readonly look = signal<'strip' | 'rail' | 'tray'>('strip');
  protected readonly speed = signal(40);
  protected readonly lookOptions = pickOptions<'strip' | 'rail' | 'tray'>([
    'strip',
    'rail',
    'tray',
  ]);
  protected readonly speedOptions = [15, 40, 100].map((value) => ({ value, label: String(value) }));
  protected readonly reverse = signal(false);
  protected readonly covers = COVERS;
  protected readonly logos = LOGOS;
  protected readonly quotes = QUOTES;
}
