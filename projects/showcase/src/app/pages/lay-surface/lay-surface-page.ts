import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type RubyPaint } from '@reazndev/ruby-ui';
import { rubyUpload } from '@reazndev/ruby-ui/icons';
import { RubySurface } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-lay-surface-page',
  imports: [LAY_IMPORTS, RubySurface, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Surface and well"
      lede="Any box on a layer, drawn by the shape engine."
    >
      <sc-section title="Layers">
        @for (l of layers; track l.n) {
          <div
            class="tile"
            [rubySurface]="l.n"
          >
            <b>{{ l.n > 0 ? '+' + l.n : l.n }}</b>
            <span class="s">{{ l.name }}</span>
          </div>
        }
      </sc-section>

      <sc-section title="Raised paint">
        <ng-container *rubyLazy>
          @for (p of paints; track p) {
            <div
              class="tile"
              rubySurface="1"
              [paint]="p"
            >
              <b>+1</b>
              <span class="s">{{ p }}</span>
            </div>
          }
        </ng-container>
      </sc-section>

      <sc-section title="Well">
        <ng-container *rubyLazy>
          <div
            rubySurface="-1"
            class="drop"
          >
            <ruby-icon
              class="drop-icon"
              [icon]="rubyUpload"
            />
            <span class="m">Drop files</span>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ paint: paint() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Paint
            <ruby-select
              [options]="paintOptions"
              [value]="paint()"
              (valueChange)="paint.set($event ?? 'float')"
              aria-label="Paint"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <div
            class="tile"
            rubySurface="1"
            [paint]="paint()"
          >
            <b>+1</b>
            <span class="s">Float</span>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .tile {
        display: grid;
        align-content: space-between;
        width: 120px;
        height: 104px;
        padding: 12px;
        box-sizing: border-box;
        border-radius: 14px;
      }
      .tile[data-paint='primary'] {
        color: var(--pri-fg);
      }
      .tile[data-paint='primary'] .s {
        color: inherit;
        opacity: 0.8;
      }
      .tile b {
        font-size: 18px;
        font-weight: 650;
        font-variant-numeric: tabular-nums;
      }
      .drop {
        display: grid;
        padding: 6px;
        place-items: center;
        gap: 6px;
        width: min(100%, 280px);
        height: 140px;
        box-sizing: border-box;
      }
      .drop-icon {
        font-size: 22px;
        color: var(--fg-3);
      }
    `,
  ],
})
export class LaySurfacePage {
  protected readonly layers = [
    { n: -2, name: 'Well in a card' },
    { n: -1, name: 'Card' },
    { n: 0, name: 'Ground' },
    { n: 1, name: 'Float' },
  ];
  protected readonly paints: readonly RubyPaint[] = ['float', 'control', 'quiet', 'primary'];
  protected readonly paintOptions = pickOptions<RubyPaint>([
    'float',
    'control',
    'quiet',
    'primary',
  ]);
  protected readonly rubyUpload = rubyUpload;
  protected readonly paint = signal<RubyPaint>('float');
}
