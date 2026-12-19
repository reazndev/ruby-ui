import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyChip } from '@reazndev/ruby-ui/display';
import {
  RubyCard,
  RubyScrollArea,
  type RubyScrollEdge,
  RubySurface,
} from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const ROWS = [
  'Inbox',
  'Drafts',
  'Sent',
  'Archive',
  'Spam',
  'Design review',
  'Roadmap',
  'Billing',
  'Changelog',
  'Releases',
  'Incidents',
  'On call',
  'Hiring',
  'Offsite',
  'Docs',
  'Research',
  'Support',
  'Legal',
].map((title, i) => ({ title, n: (i * 7 + 3) % 40 }));

type ScrollOrientation = 'vertical' | 'horizontal';

@Component({
  selector: 'sc-lay-scroll-area-page',
  imports: [
    LAY_IMPORTS,
    NgTemplateOutlet,
    RubyScrollArea,
    RubyCard,
    RubyChip,
    RubySurface,
    RubySwitch,
    RubySelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template
      #list
      let-rows
    >
      @for (r of rows; track r.n) {
        <div class="r"
          ><span>{{ r.title }}</span
          ><span class="s">{{ r.n }}</span></div
        >
      }
    </ng-template>

    <sc-page
      title="Scroll area"
      lede="The thumb shows while you scroll; edges fade where there is more."
    >
      <sc-versions>
        <sc-version
          name="Edge fade"
          label="default"
        >
          <ruby-card class="demo box">
            <ruby-scroll-area class="area">
              <ng-container *ngTemplateOutlet="list; context: { $implicit: rows }" />
            </ruby-scroll-area>
          </ruby-card>
        </sc-version>
      </sc-versions>

      <sc-section title="Blur edge">
        <ng-container *rubyLazy>
          <ruby-card class="demo box">
            <ruby-scroll-area
              class="area"
              edge="blur"
            >
              <ng-container *ngTemplateOutlet="list; context: { $implicit: rows }" />
            </ruby-scroll-area>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Plain">
        <ng-container *rubyLazy>
          <ruby-card class="demo box">
            <ruby-scroll-area
              class="area"
              edge="none"
            >
              <ng-container *ngTemplateOutlet="list; context: { $implicit: rows }" />
            </ruby-scroll-area>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="On every layer">
        <ng-container *rubyLazy>
          <div class="layers">
            @for (l of layers; track l.n) {
              <figure>
                <div
                  class="layer"
                  [rubySurface]="l.n"
                >
                  <ruby-scroll-area class="small">
                    <ng-container *ngTemplateOutlet="list; context: { $implicit: rows }" />
                  </ruby-scroll-area>
                </div>
                <figcaption class="s">{{ l.name }}</figcaption>
              </figure>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Horizontal">
        <ng-container *rubyLazy>
          <ruby-scroll-area
            orientation="horizontal"
            class="h"
          >
            <div class="chips">
              @for (r of rows; track r.n) {
                <ruby-chip variant="sunken">{{ r.title }}</ruby-chip>
              }
            </div>
          </ruby-scroll-area>
        </ng-container>
      </sc-section>

      <sc-section title="Fits, no fade">
        <ng-container *rubyLazy>
          <ruby-card class="demo box">
            <ruby-scroll-area class="fit">
              <ng-container *ngTemplateOutlet="list; context: { $implicit: rows.slice(0, 3) }" />
            </ruby-scroll-area>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ orientation: orientation(), edge: edge(), focusable: focusable() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Orientation
            <ruby-select
              [options]="orientationOptions"
              [value]="orientation()"
              (valueChange)="orientation.set($event ?? 'vertical')"
              aria-label="Orientation"
          /></label>
          <label class="ctrl"
            >Edge
            <ruby-select
              [options]="edgeOptions"
              [value]="edge()"
              (valueChange)="edge.set($event ?? 'fade')"
              aria-label="Edge"
          /></label>
          <ruby-switch [(checked)]="focusable">Focusable</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-card class="demo box">
            <ruby-scroll-area
              [class]="orientation() === 'vertical' ? 'area' : 'h'"
              [orientation]="orientation()"
              [edge]="edge()"
              [focusable]="focusable()"
            >
              @if (orientation() === 'vertical') {
                @for (r of rows; track r.n) {
                  <div class="r"
                    ><span>{{ r.title }}</span
                    ><span class="s">{{ r.n }}</span></div
                  >
                }
              } @else {
                <div class="chips">
                  @for (r of rows; track r.n) {
                    <ruby-chip variant="sunken">{{ r.title }}</ruby-chip>
                  }
                </div>
              }
            </ruby-scroll-area>
          </ruby-card>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .box {
        --card-pad: 6px;
      }
      .area {
        height: 236px;
        border-radius: 14px;
      }
      .fit {
        border-radius: 14px;
      }
      .r {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 40px;
        padding: 0 12px;
        font-size: 14px;
      }
      .r + .r {
        border-top: 1px solid var(--row-line);
      }
      .layers {
        align-self: stretch;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 14px;
      }
      figure {
        display: grid;
        gap: 6px;
        justify-items: center;
        margin: 0;
      }
      .layer {
        box-sizing: border-box;
        width: 100%;
        padding: 6px;
      }
      .small {
        height: 150px;
        border-radius: 14px;
      }
      .h {
        width: min(100%, 520px);
      }
      .chips {
        display: flex;
        gap: 6px;
        padding: 4px 2px 14px;
        width: max-content;
      }
    `,
  ],
})
export class LayScrollAreaPage {
  protected readonly layers = [
    { n: -2, name: 'Well' },
    { n: -1, name: 'Card' },
    { n: 0, name: 'Ground' },
    { n: 1, name: 'Float' },
  ];
  protected readonly rows = ROWS;
  protected readonly edgeOptions = pickOptions<RubyScrollEdge>(['fade', 'blur', 'none']);
  protected readonly orientationOptions = pickOptions<ScrollOrientation>([
    'vertical',
    'horizontal',
  ]);
  protected readonly orientation = signal<ScrollOrientation>('vertical');
  protected readonly edge = signal<RubyScrollEdge>('fade');
  protected readonly focusable = signal(true);
}
