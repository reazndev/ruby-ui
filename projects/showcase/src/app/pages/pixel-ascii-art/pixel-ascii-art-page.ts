import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type AsciiPatternName } from '@reazndev/ruby-ui/pixel';
import { pickOptions, PIXEL_IMPORTS } from '@showcase/pages/pixel-shared/pixel-shared';

const HEAT = ['--fg-3', '--fg', '--ruby-900'];

@Component({
  selector: 'sc-pixel-ascii-art-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="ASCII art"
      lede="Generative character animation for loaders and hero art."
    >
      <sc-versions>
        <sc-version
          name="Noise field"
          label="default"
        >
          <ruby-ascii-art
            class="art"
            label="Drifting noise"
          />
        </sc-version>
        <sc-version
          name="Spinning torus"
          label='pattern="torus"'
        >
          <ruby-ascii-art
            class="art"
            pattern="torus"
            cell="11"
            [color]="heat"
            label="A spinning ring"
          />
        </sc-version>
      </sc-versions>

      <sc-section title="Wave loader">
        <ng-container *rubyLazy>
          <div class="loaders">
            <ruby-ascii-art
              class="wave lg"
              pattern="wave"
              cell="14"
              color="--ruby-900"
              label="Loading"
            />
            <ruby-ascii-art
              class="wave md"
              pattern="wave"
              cell="12"
              color="--fg-2"
              label="Loading"
            />
            <span class="inline"
              ><ruby-ascii-art
                class="wave sm"
                pattern="wave"
                cell="10"
                color="--fg-3"
                label="Loading"
              />Syncing</span
            >
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Colors">
        <ng-container *rubyLazy>
          <div class="px-grid">
            @for (c of colors; track c.label) {
              <div>
                <ruby-ascii-art
                  class="art"
                  pattern="torus"
                  [color]="c.value"
                  [label]="c.label"
                />
                <div class="px-cap">{{ c.label }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Cell sizes">
        <ng-container *rubyLazy>
          <div class="px-grid">
            @for (size of cellSizes; track size) {
              <div>
                <ruby-ascii-art
                  class="art"
                  pattern="torus"
                  [cell]="size"
                  label="A spinning ring"
                />
                <div class="px-cap">{{ size }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ pattern: pattern(), cell: cell() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Pattern
            <ruby-select
              [options]="patternOptions"
              [value]="pattern()"
              (valueChange)="pattern.set($event ?? 'noise')"
              aria-label="Pattern"
          /></label>
          <label class="ctrl"
            >Cell
            <ruby-select
              [options]="cellOptions"
              [value]="cell()"
              (valueChange)="cell.set($event ?? '10')"
              aria-label="Cell"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-ascii-art
            class="art"
            [pattern]="pattern()"
            [cell]="cell()"
            label="Drifting noise"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
  styles: `
    .art {
      width: 100%;
      aspect-ratio: 4 / 3;
    }
    .loaders {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 22px;
    }
    .wave.lg {
      width: min(260px, 100%);
      height: 84px;
    }
    .wave.md {
      width: 160px;
      height: 12px;
    }
    .wave.sm {
      width: 60px;
      height: 10px;
    }
    .inline {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--fg-2);
    }
  `,
})
export class PixelAsciiArtPage {
  protected readonly heat = HEAT;
  protected readonly colors = [
    { label: 'Heat', value: HEAT },
    { label: 'Ink', value: '--fg-2' },
    { label: 'Ruby', value: '--ruby-900' },
  ];
  protected readonly cellSizes = [6, 10, 16];
  protected readonly patternOptions = pickOptions<AsciiPatternName>(['noise', 'torus', 'wave']);
  protected readonly cellOptions = pickOptions(['6', '8', '10', '12', '14', '18']);
  protected readonly pattern = signal<AsciiPatternName>('noise');
  protected readonly cell = signal('10');
}
