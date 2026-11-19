import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PIXEL_IMPORTS } from '../pixel-shared/pixel-shared';

@Component({
  selector: 'sc-pixel-ascii-art-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="ASCII art" lede="Generative character animation for loaders and hero art.">
      <sc-versions>
        <sc-version name="A" label="Spinning torus">
          <ru-ascii-art class="art" pattern="torus" cell="11" [color]="heat" label="A spinning ring" />
        </sc-version>
        <sc-version name="B" label="Noise field">
          <ru-ascii-art class="art" pattern="noise" cell="10" [color]="mist" label="Drifting noise" />
        </sc-version>
        <sc-version name="C" label="Wave loader">
          <div class="loaders">
            <ru-ascii-art class="wave lg" pattern="wave" cell="14" color="--ruby-900" label="Loading" />
            <ru-ascii-art class="wave md" pattern="wave" cell="12" color="--fg-2" label="Loading" />
            <span class="inline"><ru-ascii-art class="wave sm" pattern="wave" cell="10" color="--fg-3" label="Loading" />Syncing</span>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss', '../pixel-shared/pixel.scss'],
  styles: [
    `
      .art { width: 100%; aspect-ratio: 4 / 3; }
      .loaders { display: flex; flex-direction: column; align-items: center; gap: 22px; }
      .wave.lg { width: 260px; height: 84px; }
      .wave.md { width: 160px; height: 12px; }
      .wave.sm { width: 60px; height: 10px; }
      .inline { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--fg-2); }
    `,
  ],
})
export class PixelAsciiArtPage {
  protected readonly heat = ['--fg-3', '--fg', '--ruby-900'];
  protected readonly mist = ['--fg-3', '--ruby-900'];
}
