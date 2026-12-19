import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySparkline } from '@reazndev/ruby-ui/data';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

type Tone = 'accent' | 'neutral';

const SERIES = [
  [12, 14, 13, 17, 16, 21, 19, 24, 23, 27, 26, 31],
  [40, 38, 41, 36, 33, 35, 30, 28, 29, 25, 24, 22],
  [8, 9, 14, 12, 18, 16, 15, 22, 20, 26, 24, 25],
];

@Component({
  selector: 'sc-data-sparkline-page',
  imports: [SC_KIT, RubySparkline, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Sparkline"
      lede="A trend in a line of text."
    >
      <sc-section title="Soft area">
        <div class="stats">
          @for (s of stats; track s.label) {
            <div class="stat">
              <span class="label">{{ s.label }}</span>
              <span class="value">{{ s.value }}</span>
              <ruby-sparkline
                [values]="s.values"
                [class.down]="s.down"
                [attr.aria-label]="s.label + ' trend'"
              />
            </div>
          }
        </div>
      </sc-section>
      <sc-section title="Sizes">
        <ng-container *rubyLazy>
          <ruby-sparkline
            class="small"
            [values]="stats[0].values"
            aria-label="Tokens trend, small"
          />
          <ruby-sparkline
            class="large"
            [values]="stats[2].values"
            aria-label="Sessions trend, large"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ tone: tone() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Tone
            <ruby-select
              [options]="toneOptions"
              [value]="tone()"
              (valueChange)="tone.set($event ?? 'accent')"
              aria-label="Tone"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-sparkline
            class="large"
            [values]="stats[0].values"
            [tone]="tone()"
            aria-label="Tokens trend"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .stats {
      display: grid;
      gap: 14px;
      width: 100%;
      max-width: 300px;
    }
    .stat {
      display: grid;
      grid-template-columns: 1fr auto auto;
      align-items: center;
      gap: 14px;
    }
    .label {
      color: var(--fg-2);
      font-size: 13px;
    }
    .value {
      color: var(--fg);
      font-size: 14px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    ruby-sparkline.down {
      color: var(--fg-3);
    }
    ruby-sparkline.small {
      width: 64px;
      height: 18px;
    }
    ruby-sparkline.large {
      width: 240px;
      height: 64px;
    }
  `,
})
export class DataSparklinePage {
  protected readonly stats = [
    { label: 'Tokens', value: '1.4M', values: SERIES[0], down: false },
    { label: 'Latency', value: '220ms', values: SERIES[1], down: true },
    { label: 'Sessions', value: '106', values: SERIES[2], down: false },
  ];
  protected readonly tone = signal<Tone>('accent');
  protected readonly toneOptions = pickOptions<Tone>(['accent', 'neutral']);
}
