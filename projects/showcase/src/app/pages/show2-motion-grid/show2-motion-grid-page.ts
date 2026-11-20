import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuMotionGrid, RuMotionGridCell, RuMotionGridPattern } from '@ruby/ui';
import { SHOW2_IMPORTS } from '../show2-shared/show2';

@Component({
  selector: 'sc-show2-motion-grid-page',
  imports: [SHOW2_IMPORTS, RuMotionGrid],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Motion grid" lede="Cells animating in patterns, for loading states and hero decoration.">
      <sc-versions id="grid">
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="tray" ruShape ruLayer="-2">
              <ru-motion-grid [pattern]="v.pattern" [cell]="v.cell" [size]="v.size" [gap]="v.gap" [class]="v.tone" />
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Patterns">
        <div class="patterns">
          @for (p of patterns; track p) {
            <div class="tray small" ruShape ruLayer="-2">
              <ru-motion-grid [pattern]="p" cell="tile" [size]="10" [gap]="4" />
            </div>
          }
        </div>
      </sc-section>

      <sc-section title="Hero">
        <div class="hero" ruShape ruLayer="1">
          <ru-motion-grid class="bg neutral" pattern="ripple" cell="dot" [size]="12" [gap]="8" />
          <div class="copy">
            <h2>Quiet motion</h2>
            <button ruButton variant="primary">Get started</button>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .tray {
      width: 100%;
      padding: 14px;
      box-sizing: border-box;
      border-radius: var(--r-card);
    }
    .tray ru-motion-grid { height: 200px; }
    .tray.small ru-motion-grid { height: 120px; }
    .patterns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
      gap: 16px;
      width: 100%;
    }
    .neutral { --ru-grid-lit: var(--fg-2); }
    .hero {
      position: relative;
      display: grid;
      place-items: center;
      width: 100%;
      height: 300px;
      border-radius: var(--r-card);
      overflow: hidden;
    }
    .hero .bg {
      position: absolute;
      inset: 0;
      height: 100%;
      /* Keep the copy legible: the grid fades out behind it. */
      mask-image: radial-gradient(closest-side, transparent 45%, #000 100%);
    }
    .copy {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      pointer-events: none;
    }
    .copy button { pointer-events: auto; }
    h2 { margin: 0; font-size: clamp(26px, 6vw, 40px); font-weight: 650; letter-spacing: -0.03em; }
  `,
})
export class Show2MotionGridPage {
  protected readonly patterns: RuMotionGridPattern[] = ['wave', 'ripple', 'twinkle'];
  protected readonly versions: {
    name: string;
    label: string;
    pattern: RuMotionGridPattern;
    cell: RuMotionGridCell;
    size: number;
    gap: number;
    tone: string;
  }[] = [
    { name: 'A', label: 'Swelling tiles', pattern: 'wave', cell: 'tile', size: 14, gap: 6, tone: '' },
    { name: 'B', label: 'Pointer ripple', pattern: 'ripple', cell: 'dot', size: 12, gap: 6, tone: '' },
    { name: 'C', label: 'Twinkling marks', pattern: 'twinkle', cell: 'plus', size: 16, gap: 6, tone: 'neutral' },
  ];
}
