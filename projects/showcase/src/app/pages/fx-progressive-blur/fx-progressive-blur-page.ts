import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyProgressiveBlur } from '@reazndev/ruby-ui/effects';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-fx-progressive-blur-page',
  imports: [FX_IMPORTS, RubyProgressiveBlur, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Progressive blur"
      lede="A blur that deepens toward any edge: top, bottom, left or right."
    >
      <sc-section title="Top and bottom">
        <div class="frame">
          <div
            class="scroll"
            tabindex="0"
            aria-label="Changelog"
          >
            @for (item of items; track $index) {
              <div
                class="fx-card row"
                rubyShape
                rubyLayer="-1"
              >
                <b>{{ item[0] }}</b>
                <span class="fx-muted">{{ item[1] }}</span>
              </div>
            }
          </div>
          <ruby-progressive-blur
            side="top"
            [blur]="12"
          />
          <ruby-progressive-blur
            side="bottom"
            [blur]="12"
          />
        </div>
      </sc-section>

      <sc-section title="Left and right">
        <ng-container *rubyLazy>
          <div class="frame-h">
            <div
              class="scroll-h"
              tabindex="0"
              aria-label="Features"
            >
              @for (item of items; track $index) {
                <div
                  class="fx-card tile"
                  rubyShape
                  rubyLayer="-1"
                >
                  <b>{{ item[0] }}</b>
                  <span class="fx-muted">{{ item[1] }}</span>
                </div>
              }
            </div>
            <ruby-progressive-blur
              side="left"
              [blur]="12"
            />
            <ruby-progressive-blur
              side="right"
              [blur]="12"
            />
          </div>
        </ng-container>
      </sc-section>
      <sc-section title="Strength">
        <ng-container *rubyLazy>
          @for (px of strengths; track px) {
            <div class="frame small">
              <div
                class="scroll"
                tabindex="0"
                [attr.aria-label]="px + ' px'"
              >
                @for (item of items.slice(0, 4); track $index) {
                  <div
                    class="fx-card row"
                    rubyShape
                    rubyLayer="-1"
                  >
                    <b>{{ item[0] }}</b>
                  </div>
                }
              </div>
              <ruby-progressive-blur
                side="top"
                [blur]="px"
              />
              <ruby-progressive-blur
                side="bottom"
                [blur]="px"
              />
            </div>
          }
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ side: side(), blur: blur() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Side
            <ruby-select
              [options]="sideOptions"
              [value]="side()"
              (valueChange)="side.set($event ?? 'top')"
              aria-label="Side"
          /></label>
          <label class="ctrl"
            >Blur
            <ruby-select
              [options]="blurOptions"
              [value]="blur()"
              (valueChange)="blur.set($event ?? 12)"
              aria-label="Blur"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <div class="frame">
            <div
              class="scroll"
              tabindex="0"
              aria-label="Changelog"
            >
              @for (item of items; track $index) {
                <div
                  class="fx-card row"
                  rubyShape
                  rubyLayer="-1"
                >
                  <b>{{ item[0] }}</b>
                  <span class="fx-muted">{{ item[1] }}</span>
                </div>
              }
            </div>
            <ruby-progressive-blur
              [side]="side()"
              [blur]="blur()"
            />
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .frame {
        position: relative;
        width: 100%;
        max-width: 280px;
        height: 260px;
        border-radius: var(--r-card);
      }
      .scroll {
        height: 100%;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 40px 6px;
        box-sizing: border-box;
        scrollbar-width: none;
      }
      .frame.small {
        max-width: 200px;
        height: 200px;
      }
      .row {
        padding: 12px 16px;
      }
      .frame ruby-progressive-blur {
        --ruby-blur-size: 72px;
      }

      .frame-h {
        position: relative;
        width: 100%;
        max-width: 440px;
        border-radius: var(--r-card);
      }
      .scroll-h {
        overflow-x: auto;
        display: flex;
        gap: 10px;
        padding: 10px 44px;
        box-sizing: border-box;
        scrollbar-width: none;
      }
      .tile {
        flex: none;
        width: 152px;
        padding: 14px 16px;
      }
      .frame-h ruby-progressive-blur {
        --ruby-blur-size: 64px;
      }
    `,
  ],
})
export class FxProgressiveBlurPage {
  protected readonly strengths = [6, 12, 20];
  protected readonly sideOptions = pickOptions(['top', 'bottom', 'left', 'right'] as const);
  protected readonly blurOptions = this.strengths.map((value) => ({ value, label: `${value} px` }));
  protected readonly side = signal<'top' | 'bottom' | 'left' | 'right'>('top');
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
