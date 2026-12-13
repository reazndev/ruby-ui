import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyChip } from '@reazndev/ruby-ui/display';
import { RubyCard, RubyScrollArea, RubyScrollEdge, RubySurface } from '@reazndev/ruby-ui/layout';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

const ROWS = [
  'Inbox', 'Drafts', 'Sent', 'Archive', 'Spam', 'Design review', 'Roadmap', 'Billing', 'Changelog',
  'Releases', 'Incidents', 'On call', 'Hiring', 'Offsite', 'Docs', 'Research', 'Support', 'Legal',
].map((title, i) => ({ title, n: (i * 7 + 3) % 40 }));

@Component({
  selector: 'sc-lay-scroll-area-page',
  imports: [LAY_IMPORTS, NgTemplateOutlet, RubyScrollArea, RubyCard, RubyChip, RubySurface, RubySegmented, RubySwitch, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #list let-rows>
      @for (r of rows; track r.n) {
        <div class="r"><span>{{ r.title }}</span><span class="s">{{ r.n }}</span></div>
      }
    </ng-template>

    <sc-page title="Scroll area" lede="The thumb shows while you scroll; edges fade where there is more.">
      <sc-versions>
        @for (v of versions; track v.edge) {
          <sc-version [name]="v.name" [label]="v.label">
            <ruby-card class="demo box">
              <ruby-scroll-area class="area" [edge]="v.edge">
                <ng-container *ngTemplateOutlet="list; context: { $implicit: rows }" />
              </ruby-scroll-area>
            </ruby-card>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="On every layer">
        <div class="controls">
          <ruby-segmented [value]="edge()" (valueChange)="edge.set($event ?? 'fade')" aria-label="edge">
            @for (v of versions; track v.edge) {
              <button [rubyToggle]="v.edge">{{ v.name }}</button>
            }
          </ruby-segmented>
          <ruby-switch [(checked)]="focusable">Tab stop</ruby-switch>
        </div>
        <div class="tweak">
          <div class="layers">
            @for (l of layers; track l.n) {
              <figure>
                <div class="layer" [rubySurface]="l.n">
                  <ruby-scroll-area class="small" [edge]="edge()" [focusable]="focusable()">
                    <ng-container *ngTemplateOutlet="list; context: { $implicit: rows }" />
                  </ruby-scroll-area>
                </div>
                <figcaption class="s">{{ l.name }}</figcaption>
              </figure>
            }
          </div>
        </div>
      </sc-section>

      <sc-section title="Horizontal">
        <ruby-scroll-area orientation="horizontal" class="h" [edge]="edge()">
          <div class="chips">
            @for (r of rows; track r.n) {
              <ruby-chip variant="sunken">{{ r.title }}</ruby-chip>
            }
          </div>
        </ruby-scroll-area>
      </sc-section>

      <sc-section title="Fits, no fade">
        <ruby-card class="demo box">
          <ruby-scroll-area class="fit" [edge]="edge()">
            <ng-container *ngTemplateOutlet="list; context: { $implicit: rows.slice(0, 3) }" />
          </ruby-scroll-area>
        </ruby-card>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .box { --card-pad: 6px; }
      .area { height: 236px; border-radius: 14px; }
      .fit { border-radius: 14px; }
      .r { display: flex; justify-content: space-between; align-items: center; height: 40px; padding: 0 12px; font-size: 14px; }
      .r + .r { border-top: 1px solid var(--row-line); }
      .tweak { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; width: 100%; }
      .layers { align-self: stretch; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 14px; }
      figure { display: grid; gap: 6px; justify-items: center; margin: 0; }
      .layer { box-sizing: border-box; width: 100%; padding: 6px; }
      .small { height: 150px; border-radius: 14px; }
      .h { width: min(100%, 520px); }
      .chips { display: flex; gap: 6px; padding: 4px 2px 14px; width: max-content; }
    `,
  ],
})
export class LayScrollAreaPage {
  protected readonly versions: { name: string; label: string; edge: RubyScrollEdge }[] = [
    { name: 'Edge fade', label: 'default', edge: 'fade' },
    { name: 'Blur edge', label: 'edge="blur"', edge: 'blur' },
    { name: 'Plain', label: 'edge="none"', edge: 'none' },
  ];
  protected readonly layers = [
    { n: -2, name: 'Well' },
    { n: -1, name: 'Card' },
    { n: 0, name: 'Ground' },
    { n: 1, name: 'Float' },
  ];
  protected readonly rows = ROWS;
  protected readonly edge = signal<RubyScrollEdge>('fade');
  protected readonly focusable = signal(true);
}
