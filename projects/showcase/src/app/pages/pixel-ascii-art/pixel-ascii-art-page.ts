import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AsciiPatternName } from '@reazndev/ruby-ui/pixel';
import { PIXEL_IMPORTS } from '../pixel-shared/pixel-shared';

const HEAT = ['--fg-3', '--fg', '--ruby-900'];
const COLORS: Record<string, string | readonly string[]> = { ink: '--fg-2', ruby: '--ruby-900', heat: HEAT };

@Component({
  selector: 'sc-pixel-ascii-art-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="ASCII art" lede="Generative character animation for loaders and hero art.">
      <sc-versions>
        <sc-version name="Noise field" label="default">
          <ruby-ascii-art class="art" label="Drifting noise" />
        </sc-version>
        <sc-version name="Spinning torus" label='pattern="torus"'>
          <ruby-ascii-art class="art" pattern="torus" cell="11" [color]="heat" label="A spinning ring" />
        </sc-version>
        <sc-version name="Wave loader" label='pattern="wave"'>
          <div class="loaders">
            <ruby-ascii-art class="wave lg" pattern="wave" cell="14" color="--ruby-900" label="Loading" />
            <ruby-ascii-art class="wave md" pattern="wave" cell="12" color="--fg-2" label="Loading" />
            <span class="inline"><ruby-ascii-art class="wave sm" pattern="wave" cell="10" color="--fg-3" label="Loading" />Syncing</span>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="tweak-controls">
          <ruby-segmented [value]="pattern()" (valueChange)="pattern.set($event ?? 'noise')" aria-label="Pattern">
            <button rubyToggle="noise">Noise</button>
            <button rubyToggle="torus">Torus</button>
            <button rubyToggle="wave">Wave</button>
          </ruby-segmented>
          <ruby-segmented [value]="colorName()" (valueChange)="colorName.set($event ?? 'heat')" aria-label="Color">
            <button rubyToggle="heat">Heat</button>
            <button rubyToggle="ink">Ink</button>
            <button rubyToggle="ruby">Ruby</button>
          </ruby-segmented>
          <sc-tweak-slider label="Cell" [min]="6" [max]="18" [(value)]="cell" />
        </div>
        <div class="tweak">
          <ruby-ascii-art class="art" [pattern]="pattern()" [cell]="cell()" [color]="color()" label="Tweakable pattern" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
  styles: `
    .art { width: 100%; aspect-ratio: 4 / 3; }
    .loaders { display: flex; flex-direction: column; align-items: center; gap: 22px; }
    .wave.lg { width: min(260px, 100%); height: 84px; }
    .wave.md { width: 160px; height: 12px; }
    .wave.sm { width: 60px; height: 10px; }
    .inline { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--fg-2); }
  `,
})
export class PixelAsciiArtPage {
  protected readonly heat = HEAT;
  protected readonly pattern = signal<AsciiPatternName>('noise');
  protected readonly colorName = signal('heat');
  protected readonly color = computed(() => COLORS[this.colorName()]);
  protected readonly cell = signal(10);
}
