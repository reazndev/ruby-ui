import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuSurface, RuWell, ruUpload } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-surface-page',
  imports: [LAY_IMPORTS, RuSurface, RuWell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Surface and well" lede="Any box on a layer, drawn by the shape engine.">
      <sc-section title="Surface">
        @for (l of layers; track l.n) {
          <div class="tile" [ruSurface]="l.n">
            <b>{{ l.n > 0 ? '+' + l.n : l.n }}</b>
            <span class="s">{{ l.name }}</span>
          </div>
        }
      </sc-section>

      <sc-section title="Well">
        <div ruWell class="drop">
          <ru-icon class="drop-icon" [icon]="ruUpload" />
          <span class="m">Drop files</span>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .tile { display: grid; align-content: space-between; width: 120px; height: 104px; padding: 12px; box-sizing: border-box; border-radius: 14px; }
      .tile b { font-size: 18px; font-weight: 650; font-variant-numeric: tabular-nums; }
      .drop { display: grid; place-items: center; gap: 6px; width: min(100%, 280px); height: 140px; box-sizing: border-box; }
      .drop-icon { font-size: 22px; color: var(--fg-3); }
    `,
  ],
})
export class LaySurfacePage {
  protected readonly layers = [
    { n: -2, name: 'Well' },
    { n: -1, name: 'Field' },
    { n: 0, name: 'Ground' },
    { n: 1, name: 'Raised' },
    { n: 2, name: 'Float' },
  ];
  protected readonly ruUpload = ruUpload;
}
