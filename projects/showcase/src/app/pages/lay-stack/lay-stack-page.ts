import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyChip } from '@reazndev/ruby-ui/display';
import {
  RubyCard,
  RubyCluster,
  RubyGrid,
  type RubySpace,
  RubyStack,
} from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

type StackAlign = 'stretch' | 'start' | 'center' | 'end';

@Component({
  selector: 'sc-lay-stack-page',
  imports: [LAY_IMPORTS, RubyStack, RubyCluster, RubyGrid, RubyCard, RubyChip, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Stack, cluster, grid"
      lede="Spacing from one scale; the density knob scales every gap."
    >
      <sc-section title="Stack">
        <ruby-stack class="col">
          @for (i of [1, 2, 3]; track i) {
            <div class="bar"></div>
          }
        </ruby-stack>
      </sc-section>

      <sc-section title="Cluster">
        <ng-container *rubyLazy>
          <ruby-cluster class="demo">
            @for (t of tags; track t) {
              <ruby-chip variant="sunken">{{ t }}</ruby-chip>
            }
          </ruby-cluster>
        </ng-container>
      </sc-section>

      <sc-section title="Grid">
        <ng-container *rubyLazy>
          <ruby-grid
            min="160px"
            class="demo-wide"
          >
            @for (i of [1, 2, 3, 4, 5, 6]; track i) {
              <ruby-card class="cell"
                ><span class="s">{{ i }}</span></ruby-card
              >
            }
          </ruby-grid>
        </ng-container>
      </sc-section>

      <sc-section title="Gap">
        <ng-container *rubyLazy>
          @for (g of gaps; track g) {
            <ruby-stack
              [gap]="g"
              class="col"
            >
              @for (i of [1, 2, 3]; track i) {
                <div class="bar"></div>
              }
            </ruby-stack>
          }
        </ng-container>
      </sc-section>

      <sc-section title="Density">
        <ng-container *rubyLazy>
          @for (d of densities; track d.name) {
            <div
              class="dense"
              [style.--density]="d.v"
            >
              <span class="s">{{ d.name }}</span>
              <ruby-stack class="col">
                @for (i of [1, 2, 3]; track i) {
                  <div class="bar"></div>
                }
              </ruby-stack>
            </div>
          }
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ gap: gap(), align: align() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Gap
            <ruby-select
              [options]="gapOptions"
              [value]="gap()"
              (valueChange)="gap.set($event ?? 4)"
              aria-label="Gap"
          /></label>
          <label class="ctrl"
            >Align
            <ruby-select
              [options]="alignOptions"
              [value]="align()"
              (valueChange)="align.set($event ?? 'stretch')"
              aria-label="Align"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-stack
            [gap]="gap()"
            [align]="align()"
            class="col"
          >
            @for (i of [1, 2, 3]; track i) {
              <div class="bar"></div>
            }
          </ruby-stack>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .col {
        width: 140px;
      }
      .dense {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .bar {
        width: 100%;
        height: 22px;
        border-radius: 8px;
        background: var(--l-n1-bg);
        box-shadow: var(--l-n1);
      }
      .cell {
        height: 72px;
      }
    `,
  ],
})
export class LayStackPage {
  protected readonly gaps: readonly RubySpace[] = [1, 4, 8];
  protected readonly densities = [
    { name: 'Compact', v: 0.8 },
    { name: 'Default', v: 0.95 },
    { name: 'Roomy', v: 1.15 },
  ];
  protected readonly gap = signal<RubySpace>(4);
  protected readonly align = signal<StackAlign>('stretch');
  protected readonly gapOptions = ([0, 1, 2, 3, 4, 5, 6, 7, 8] as const).map((value) => ({
    value,
    label: String(value),
  }));
  protected readonly alignOptions = pickOptions<StackAlign>(['stretch', 'start', 'center', 'end']);
  protected readonly tags = ['Design', 'Motion', 'Shape', 'Tokens', 'Angular', 'Layers', 'G2'];
}
