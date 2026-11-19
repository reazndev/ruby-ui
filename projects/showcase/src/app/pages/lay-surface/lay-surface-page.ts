import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuSurface, RuWell, ruBold, ruItalic, ruLink, ruUnderline, ruUpload } from '@ruby/ui';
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

      <sc-versions>
        <sc-version name="A" label="Control tray">
          <div ruWell class="tray">
            <button ruIconButton [icon]="ruBold" aria-label="Bold"></button>
            <button ruIconButton [icon]="ruItalic" aria-label="Italic"></button>
            <button ruIconButton [icon]="ruUnderline" aria-label="Underline"></button>
            <button ruIconButton [icon]="ruLink" aria-label="Link"></button>
          </div>
        </sc-version>
        <sc-version name="B" label="Drop well">
          <div ruWell class="drop">
            <ru-icon class="drop-icon" [icon]="ruUpload" />
            <span class="m">Drop files</span>
          </div>
        </sc-version>
        <sc-version name="C" label="Down then up">
          <div ruWell class="nest">
            <div ruSurface="1" class="inner">
              <span class="t">Raised in a well</span>
              <span class="s">One step down, one up</span>
            </div>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .tile { display: grid; align-content: space-between; width: 120px; height: 104px; padding: 12px; box-sizing: border-box; border-radius: 14px; }
      .tile b { font-size: 18px; font-weight: 650; font-variant-numeric: tabular-nums; }
      .tray { display: inline-flex; gap: 2px; padding: 4px; border-radius: var(--r); }
      .drop { display: grid; place-items: center; gap: 6px; width: min(100%, 280px); height: 140px; box-sizing: border-box; }
      .drop-icon { font-size: 22px; color: var(--fg-3); }
      .nest { width: min(100%, 280px); padding: 8px; box-sizing: border-box; }
      .inner { display: grid; gap: 2px; padding: 14px 16px; border-radius: calc(var(--r-card) - 8px); }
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
  protected readonly ruBold = ruBold;
  protected readonly ruItalic = ruItalic;
  protected readonly ruUnderline = ruUnderline;
  protected readonly ruLink = ruLink;
  protected readonly ruUpload = ruUpload;
}
