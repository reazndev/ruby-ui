import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuProgressiveBlur } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

@Component({
  selector: 'sc-fx-progressive-blur-page',
  imports: [FX_IMPORTS, RuProgressiveBlur],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Progressive blur" lede="A blur that deepens toward the edge.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="frame">
              <div class="scroll" tabindex="0" aria-label="Changelog">
                @for (item of items; track $index) {
                  <div class="fx-card row" ruShape ruLayer="1">
                    <b>{{ item[0] }}</b>
                    <span class="fx-muted">{{ item[1] }}</span>
                  </div>
                }
              </div>
              <ru-progressive-blur side="top" [blur]="v.blur" [tint]="v.tint" />
              <ru-progressive-blur side="bottom" [blur]="v.blur" [tint]="v.tint" />
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .frame { position: relative; width: 100%; max-width: 280px; height: 260px; border-radius: var(--r-card); }
      .scroll { height: 100%; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding: 40px 6px; box-sizing: border-box; scrollbar-width: none; }
      .row { padding: 12px 16px; }
      ru-progressive-blur { height: 72px; }
    `,
  ],
})
export class FxProgressiveBlurPage {
  protected readonly items = [
    ['Tokens', 'Five layers, two themes'],
    ['Shape engine', 'G2 corners, inverted notches'],
    ['Motion', 'One global speed'],
    ['Icons', 'Morph any icon into any other'],
    ['Effects', 'Sliding numbers and more'],
    ['Toasts', 'Notched badge'],
  ];
  protected readonly versions = [
    { name: 'A', label: 'Pure blur', blur: 12, tint: false },
    { name: 'B', label: 'Blur and fade', blur: 8, tint: true },
  ];
}
