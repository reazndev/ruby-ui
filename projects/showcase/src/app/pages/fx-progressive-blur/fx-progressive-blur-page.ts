import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyProgressiveBlur } from '@reazndev/ruby-ui/effects';
import { FX_IMPORTS } from '../fx-shared/fx';

@Component({
  selector: 'sc-fx-progressive-blur-page',
  imports: [FX_IMPORTS, RubyProgressiveBlur, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Progressive blur" lede="A blur that deepens toward any edge: top, bottom, left or right.">
      <div class="fx-controls">
        <ruby-segmented aria-label="Blur strength" [value]="'' + blur()" (valueChange)="$event && blur.set(+$event)">
          <button rubyToggle="6">6 px</button>
          <button rubyToggle="12">12 px</button>
          <button rubyToggle="20">20 px</button>
        </ruby-segmented>
      </div>

      <sc-section title="Top and bottom">
        <div class="frame">
          <div class="scroll" tabindex="0" aria-label="Changelog">
            @for (item of items; track $index) {
              <div class="fx-card row" rubyShape rubyLayer="-1">
                <b>{{ item[0] }}</b>
                <span class="fx-muted">{{ item[1] }}</span>
              </div>
            }
          </div>
          <ruby-progressive-blur side="top" [blur]="blur()" />
          <ruby-progressive-blur side="bottom" [blur]="blur()" />
        </div>
      </sc-section>

      <sc-section title="Left and right">
        <div class="frame-h">
          <div class="scroll-h" tabindex="0" aria-label="Features">
            @for (item of items; track $index) {
              <div class="fx-card tile" rubyShape rubyLayer="-1">
                <b>{{ item[0] }}</b>
                <span class="fx-muted">{{ item[1] }}</span>
              </div>
            }
          </div>
          <ruby-progressive-blur side="left" [blur]="blur()" />
          <ruby-progressive-blur side="right" [blur]="blur()" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .frame { position: relative; width: 100%; max-width: 280px; height: 260px; border-radius: var(--r-card); }
      .scroll { height: 100%; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding: 40px 6px; box-sizing: border-box; scrollbar-width: none; }
      .row { padding: 12px 16px; }
      .frame ruby-progressive-blur { --ruby-blur-size: 72px; }

      .frame-h { position: relative; width: 100%; max-width: 440px; border-radius: var(--r-card); }
      .scroll-h { overflow-x: auto; display: flex; gap: 10px; padding: 10px 44px; box-sizing: border-box; scrollbar-width: none; }
      .tile { flex: none; width: 152px; padding: 14px 16px; }
      .frame-h ruby-progressive-blur { --ruby-blur-size: 64px; }
    `,
  ],
})
export class FxProgressiveBlurPage {
  protected readonly blur = signal(12);
  protected readonly items = [
    ['Tokens', 'Four layers, two themes'],
    ['Shape engine', 'G2 corners, inverted notches'],
    ['Motion', 'One global speed'],
    ['Icons', 'Morph any icon into any other'],
    ['Effects', 'Sliding numbers and more'],
    ['Toasts', 'Swipe to dismiss'],
  ];
}
