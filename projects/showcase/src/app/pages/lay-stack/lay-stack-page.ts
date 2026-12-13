import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButtonGroup } from '@reazndev/ruby-ui/actions';
import { RubySlider } from '@reazndev/ruby-ui/choice';
import { RubyChip } from '@reazndev/ruby-ui/display';
import { RubyCard, RubyCluster, RubyGrid, RubySpace, RubyStack } from '@reazndev/ruby-ui/layout';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-stack-page',
  imports: [LAY_IMPORTS, RubyStack, RubyCluster, RubyGrid, RubyCard, RubyChip, RubyButtonGroup, RubySlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Stack, cluster, grid" lede="Spacing from one scale; the density knob scales every gap.">
      <ruby-button-group aria-label="Density">
        @for (d of densities; track d.v) {
          <button rubyButton [attr.aria-pressed]="density() === d.v" (click)="density.set(d.v)">{{ d.name }}</button>
        }
      </ruby-button-group>
      <ruby-slider class="gap" [(value)]="gap" [min]="0" [max]="8" label="gap" />

      <div class="all" [style.--density]="density()">
        <sc-section title="Stack">
          <ruby-stack [gap]="gap()" class="col">
            @for (i of [1, 2, 3]; track i) {
              <div class="bar"></div>
            }
          </ruby-stack>
        </sc-section>

        <sc-section title="Cluster">
          <ruby-cluster [gap]="gap()" class="demo">
            @for (t of tags; track t) {
              <ruby-chip variant="sunken">{{ t }}</ruby-chip>
            }
          </ruby-cluster>
        </sc-section>

        <sc-section title="Grid">
          <ruby-grid min="160px" [gap]="gap()" class="demo-wide">
            @for (i of [1, 2, 3, 4, 5, 6]; track i) {
              <ruby-card class="cell"><span class="s">{{ i }}</span></ruby-card>
            }
          </ruby-grid>
        </sc-section>
      </div>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .all { display: flex; flex-direction: column; gap: 32px; }
      .col { width: 140px; }
      .gap { width: 220px; }
      .bar { height: 22px; border-radius: 8px; background: var(--l-n1-bg); box-shadow: var(--l-n1); }
      .cell { height: 72px; }
    `,
  ],
})
export class LayStackPage {
  protected readonly densities = [
    { name: 'Compact', v: 0.8 },
    { name: 'Default', v: 0.95 },
    { name: 'Roomy', v: 1.15 },
  ];
  protected readonly density = signal(0.95);
  protected readonly gap = signal<RubySpace>(4);
  protected readonly tags = ['Design', 'Motion', 'Shape', 'Tokens', 'Angular', 'Layers', 'G2'];
}
