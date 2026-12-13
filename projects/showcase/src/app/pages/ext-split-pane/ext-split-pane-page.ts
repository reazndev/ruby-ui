import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RubyShape } from '@reazndev/ruby-ui';
import { RubySegmented, RubySlider, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubySplitPane, RubySplitPaneOrientation, RubySplitPaneTicks } from '@reazndev/ruby-ui/extras';
import { RubyIcon, rubyFileText, rubyFolder } from '@reazndev/ruby-ui/icons';
import { RubyScrollArea } from '@reazndev/ruby-ui/layout';
import { SC_KIT } from '../../kit/kit';

const FILES = ['button.ts', 'chip.ts', 'field.scss', 'shape.ts', 'motion.ts', 'layer.ts', 'split-pane.ts'];
const STOPS = [25, 50, 75];

@Component({
  selector: 'sc-ext-split-pane-page',
  imports: [SC_KIT, NgTemplateOutlet, RubySplitPane, RubyShape, RubyIcon, RubyScrollArea, RubySegmented, RubyToggle, RubySwitch, RubySlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Split pane" lede="Drag, use the arrows, or double-click to reset. The grip shows the split while you drag.">
      <ng-template #fileList>
        <ruby-scroll-area class="fill">
          <ul class="files">
            @for (f of files; track f) {
              <li><ruby-icon [icon]="folder" /> {{ f }}</li>
            }
          </ul>
        </ruby-scroll-area>
      </ng-template>
      <ng-template #doc>
        <ruby-scroll-area class="fill">
          <div class="doc">
            <ruby-icon [icon]="file" />
            <p>Split panes keep both sides at least their minimum size, also when the window shrinks.</p>
          </div>
        </ruby-scroll-area>
      </ng-template>

      <sc-section title="Hairline">
        <div class="controls">
          <ruby-segmented [value]="orientation()" (valueChange)="orientation.set($event ?? 'horizontal')" aria-label="orientation">
            <button rubyToggle="horizontal">Side by side</button>
            <button rubyToggle="vertical">Stacked</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="snaps">Snap points</ruby-switch>
          <ruby-segmented [value]="ticks()" (valueChange)="ticks.set($event ?? 'end')" aria-label="ticks" [disabled]="!snaps()">
            <button rubyToggle="end">{{ orientation() === 'vertical' ? 'Right' : 'Bottom' }}</button>
            <button rubyToggle="start">{{ orientation() === 'vertical' ? 'Left' : 'Top' }}</button>
            <button rubyToggle="none">Off</button>
          </ruby-segmented>
          <ruby-slider class="min" [(value)]="min" [min]="48" [max]="200" [step]="8" label="min" />
        </div>
        <div class="tweak">
          <div class="frame" [class.tall]="orientation() === 'vertical'" rubyShape data-layer="-1">
            <ruby-split-pane [(size)]="size" [orientation]="orientation()" [min]="min()" [snaps]="snaps() ? stops : []" [ticks]="ticks()">
              <div rubyStart class="pane"><ng-container [ngTemplateOutlet]="fileList" /></div>
              <div rubyEnd class="pane"><ng-container [ngTemplateOutlet]="doc" /></div>
            </ruby-split-pane>
          </div>
          <code class="api">{{ api() }}</code>
        </div>
      </sc-section>

      <sc-section title="Nested">
        <div class="frame tall" rubyShape data-layer="-1">
          <ruby-split-pane [(size)]="outer" [min]="96" [snaps]="stops">
            <div rubyStart class="pane"><ng-container [ngTemplateOutlet]="fileList" /></div>
            <ruby-split-pane rubyEnd orientation="vertical" [(size)]="inner" [min]="72" [snaps]="[30, 50, 70]">
              <div rubyStart class="pane"><ng-container [ngTemplateOutlet]="doc" /></div>
              <div rubyEnd class="pane"><ng-container [ngTemplateOutlet]="fileList" /></div>
            </ruby-split-pane>
          </ruby-split-pane>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .tweak { display: flex; flex-direction: column; gap: 14px; width: 100%; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; }
    .min { width: 180px; }
    .api { font-size: 12px; color: var(--fg-3); overflow-wrap: anywhere; }
    .frame { display: flex; width: 100%; height: 220px; border-radius: var(--r-card); overflow: clip; }
    .frame.tall { height: 340px; }
    .pane { box-sizing: border-box; display: flex; flex-direction: column; padding: 6px; }
    .fill { flex: 1; border-radius: 14px; }
    .files { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 8px; list-style: none; }
    .files li { flex: none; display: flex; align-items: center; gap: 8px; height: 30px; color: var(--fg-2); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .files ruby-icon { color: var(--fg-3); font-size: 15px; }
    .doc { display: flex; flex-direction: column; gap: 10px; padding: 8px; color: var(--fg-2); font-size: 14px; line-height: 1.5; }
    .doc ruby-icon { color: var(--fg-3); font-size: 18px; }
    .doc p { margin: 0; }
  `,
})
export class ExtSplitPanePage {
  protected readonly files = FILES;
  protected readonly folder = rubyFolder;
  protected readonly file = rubyFileText;
  protected readonly stops = STOPS;
  protected readonly size = signal(34);
  protected readonly orientation = signal<RubySplitPaneOrientation>('horizontal');
  protected readonly snaps = signal(true);
  protected readonly ticks = signal<RubySplitPaneTicks>('end');
  protected readonly min = signal(96);
  protected readonly outer = signal(34);
  protected readonly inner = signal(50);
  protected readonly api = computed(() =>
    [
      `orientation="${this.orientation()}"`,
      `min="${this.min()}"`,
      this.snaps() ? `[snaps]="[${STOPS.join(', ')}]" ticks="${this.ticks()}"` : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
}
