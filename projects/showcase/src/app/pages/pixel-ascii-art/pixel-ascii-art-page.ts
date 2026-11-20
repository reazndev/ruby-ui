import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AsciiPatternName } from '@ruby/ui';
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
          <ru-ascii-art class="art" label="Drifting noise" />
        </sc-version>
        <sc-version name="Spinning torus" label='pattern="torus"'>
          <ru-ascii-art class="art" pattern="torus" cell="11" [color]="heat" label="A spinning ring" />
        </sc-version>
        <sc-version name="Wave loader" label='pattern="wave"'>
          <div class="loaders">
            <ru-ascii-art class="wave lg" pattern="wave" cell="14" color="--ruby-900" label="Loading" />
            <ru-ascii-art class="wave md" pattern="wave" cell="12" color="--fg-2" label="Loading" />
            <span class="inline"><ru-ascii-art class="wave sm" pattern="wave" cell="10" color="--fg-3" label="Loading" />Syncing</span>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="px-tweak">
          <ru-ascii-art class="art" [pattern]="pattern()" [cell]="cell()" [color]="color()" label="Tweakable pattern" />
          <div class="px-controls">
            <ru-segmented [value]="pattern()" (valueChange)="pattern.set($event ?? 'noise')" aria-label="Pattern">
              <button ruToggle="noise">Noise</button>
              <button ruToggle="torus">Torus</button>
              <button ruToggle="wave">Wave</button>
            </ru-segmented>
            <ru-segmented [value]="colorName()" (valueChange)="colorName.set($event ?? 'heat')" aria-label="Color">
              <button ruToggle="heat">Heat</button>
              <button ruToggle="ink">Ink</button>
              <button ruToggle="ruby">Ruby</button>
            </ru-segmented>
            <ru-slider class="px-slider" label="Cell" [min]="6" [max]="18" [(value)]="cell" />
          </div>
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
