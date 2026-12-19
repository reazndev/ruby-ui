import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyLayer, type RubyLayerLevel, type RubyPaint, RubyShape } from '@reazndev/ruby-ui';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

interface Tile {
  layer: RubyLayerLevel;
  name: string;
  label: string;
  /** Shows the cap paint that knobs use on the same layer. */
  knob?: boolean;
}

const TILES: Tile[] = [
  { layer: -2, name: '−2', label: 'Well in a card' },
  { layer: -1, name: '−1', label: 'Card, panel, field' },
  { layer: 0, name: '0', label: 'Ground' },
  { layer: 1, name: '+1', label: 'Popup, toast, knob', knob: true },
];

@Component({
  selector: 'sc-layers-page',
  imports: [SC_KIT, RubyShape, RubyLayer, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Layers"
      lede="Four layers, from a well inside a card to a floating popup. A −1 inside a −1 sinks to −2 on its own."
    >
      @for (theme of themes; track theme) {
        <sc-section [title]="theme === 'light' ? 'Light' : 'Dark'">
          <div
            class="board"
            [attr.data-theme]="theme"
          >
            <div class="tiles">
              @for (t of tiles; track $index) {
                <div
                  class="tile"
                  rubyShape
                  [rubyLayer]="t.layer"
                >
                  <b>
                    {{ t.name }}
                    @if (t.knob) {
                      <i
                        class="knob"
                        rubyShape
                        rubyLayer="1"
                        rubyPaint="control"
                      ></i>
                    }
                  </b>
                  <span>{{ t.label }}</span>
                </div>
              }
            </div>
            <div class="nest">
              <div
                class="tray"
                rubyShape
                rubyLayer="-1"
              >
                @for (b of ['Cut', 'Copy', 'Paste']; track b) {
                  <span
                    class="chip"
                    rubyShape
                    rubyLayer="1"
                    rubyPaint="control"
                    >{{ b }}</span
                  >
                }
              </div>
              <div
                class="card"
                rubyShape
                rubyLayer="-1"
              >
                <div
                  class="field"
                  rubyShape
                  rubyLayer="-1"
                  >Search</div
                >
                <span
                  class="chip primary"
                  rubyShape
                  rubyLayer="1"
                  rubyPaint="primary"
                  >Go</span
                >
              </div>
            </div>
          </div>
        </sc-section>
      }

      <sc-section
        title="Playground"
        [values]="{ layer: layer(), paint: paint() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Layer
            <ruby-select
              [options]="layerOptions"
              [value]="layer()"
              (valueChange)="layer.set($event ?? 1)"
              aria-label="Layer"
          /></label>
          <label class="ctrl"
            >Paint
            <ruby-select
              [options]="paintOptions"
              [value]="paint()"
              (valueChange)="paint.set($event ?? 'float')"
              aria-label="Paint"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <div
            class="tile solo"
            rubyShape
            [rubyLayer]="layer()"
            [rubyPaint]="paint()"
            ><b>{{ layerName() }}</b></div
          >
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    :host {
      display: block;
    }
    .board {
      width: 100%;
      display: grid;
      gap: 24px;
      padding: 24px;
      border-radius: var(--r-card);
      background: var(--page);
      color: var(--fg);
      box-shadow: inset 0 0 0 1px var(--row-line);
    }
    .tiles {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }
    .tile {
      display: grid;
      align-content: space-between;
      min-height: 112px;
      padding: 12px;
      border-radius: 14px;
    }
    .tile b {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 18px;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
    }
    .tile span {
      font-size: 12px;
      color: var(--fg-2);
    }
    .solo {
      width: 200px;
    }
    .knob {
      width: 30px;
      height: 18px;
      border-radius: 999px;
    }
    .nest {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: center;
    }
    .tray {
      display: inline-flex;
      gap: 4px;
      padding: 4px;
      border-radius: var(--r);
    }
    .chip {
      display: inline-flex;
      align-items: center;
      height: 30px;
      padding: 0 14px;
      border-radius: var(--r);
      font-size: 13px;
      font-weight: 500;
    }
    .card {
      display: flex;
      gap: 8px;
      align-items: center;
      padding: 12px;
      border-radius: var(--r-card);
    }
    .field {
      display: flex;
      align-items: center;
      width: 160px;
      height: 34px;
      padding: 0 14px;
      border-radius: var(--r);
      font-size: 13px;
      color: var(--fg-3);
    }
    @media (max-width: 760px) {
      .board {
        padding: 14px;
      }
      .tiles {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .field {
        width: 120px;
      }
    }
  `,
})
export class LayersPage {
  protected readonly themes = ['light', 'dark'] as const;
  protected readonly tiles = TILES;
  protected readonly layer = signal<RubyLayerLevel>(1);
  protected readonly layerOptions = TILES.map(({ layer, name }) => ({ value: layer, label: name }));
  protected readonly layerName = computed(() => TILES.find((t) => t.layer === this.layer())?.name);
  protected readonly paintOptions = pickOptions<RubyPaint>([
    'float',
    'control',
    'quiet',
    'primary',
  ]);
  protected readonly paint = signal<RubyPaint>('float');
}
