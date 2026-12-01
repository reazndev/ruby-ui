import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuButtonGroup, RuCard, RuChip, RuCluster, RuGrid, RuSlider, RuSpace, RuStack } from '@reazndev/ruby-ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-stack-page',
  imports: [LAY_IMPORTS, RuStack, RuCluster, RuGrid, RuCard, RuChip, RuButtonGroup, RuSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Stack, cluster, grid" lede="Spacing from one scale; the density knob scales every gap.">
      <ru-button-group aria-label="Density">
        @for (d of densities; track d.v) {
          <button ruButton [attr.aria-pressed]="density() === d.v" (click)="density.set(d.v)">{{ d.name }}</button>
        }
      </ru-button-group>
      <ru-slider class="gap" [(value)]="gap" [min]="0" [max]="8" label="gap" />

      <div class="all" [style.--density]="density()">
        <sc-section title="Stack">
          <ru-stack [gap]="gap()" class="col">
            @for (i of [1, 2, 3]; track i) {
              <div class="bar"></div>
            }
          </ru-stack>
        </sc-section>

        <sc-section title="Cluster">
          <ru-cluster [gap]="gap()" class="demo">
            @for (t of tags; track t) {
              <ru-chip variant="sunken">{{ t }}</ru-chip>
            }
          </ru-cluster>
        </sc-section>

        <sc-section title="Grid">
          <ru-grid min="160px" [gap]="gap()" class="demo-wide">
            @for (i of [1, 2, 3, 4, 5, 6]; track i) {
              <ru-card class="cell"><span class="s">{{ i }}</span></ru-card>
            }
          </ru-grid>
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
      .bar { height: 22px; border-radius: 8px; background: var(--l-n2-bg); box-shadow: var(--l-n2); }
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
  protected readonly gap = signal<RuSpace>(4);
  protected readonly tags = ['Design', 'Motion', 'Shape', 'Tokens', 'Angular', 'Layers', 'G2'];
}
