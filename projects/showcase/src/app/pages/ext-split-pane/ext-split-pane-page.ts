import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyShape } from '@reazndev/ruby-ui';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubySplitPane,
  type RubySplitPaneOrientation,
  type RubySplitPaneTicks,
} from '@reazndev/ruby-ui/extras';
import { rubyFileText, rubyFolder, RubyIcon } from '@reazndev/ruby-ui/icons';
import { RubyScrollArea } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const FILES = [
  'button.ts',
  'chip.ts',
  'field.scss',
  'shape.ts',
  'motion.ts',
  'layer.ts',
  'split-pane.ts',
];
const STOPS = [25, 50, 75];

@Component({
  selector: 'sc-ext-split-pane-page',
  imports: [
    SC_KIT,
    NgTemplateOutlet,
    RubySplitPane,
    RubyShape,
    RubyIcon,
    RubyScrollArea,
    RubySelect,
    RubySwitch,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Split pane"
      lede="Drag, use the arrows, or double-click to reset. The grip shows the split while you drag."
    >
      <ng-template #fileList>
        <ruby-scroll-area class="fill">
          <ul class="files">
            @for (f of files; track f) {
              <li
                ><ruby-icon [icon]="folder" /> <span class="ruby-truncate">{{ f }}</span></li
              >
            }
          </ul>
        </ruby-scroll-area>
      </ng-template>
      <ng-template #doc>
        <ruby-scroll-area class="fill">
          <div class="doc">
            <ruby-icon [icon]="file" />
            <p
              >Split panes keep both sides at least their minimum size, also when the window
              shrinks.</p
            >
          </div>
        </ruby-scroll-area>
      </ng-template>

      <sc-section title="Side by side">
        <ng-container *rubyLazy>
          <div
            class="frame"
            rubyShape
            data-layer="-1"
          >
            <ruby-split-pane
              [(size)]="size"
              [min]="96"
              [snaps]="stops"
            >
              <div
                rubyStart
                class="pane"
                ><ng-container [ngTemplateOutlet]="fileList"
              /></div>
              <div
                rubyEnd
                class="pane"
                ><ng-container [ngTemplateOutlet]="doc"
              /></div>
            </ruby-split-pane>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Stacked">
        <ng-container *rubyLazy>
          <div
            class="frame tall"
            rubyShape
            data-layer="-1"
          >
            <ruby-split-pane
              [(size)]="stacked"
              orientation="vertical"
              [min]="72"
              [snaps]="stops"
            >
              <div
                rubyStart
                class="pane"
                ><ng-container [ngTemplateOutlet]="fileList"
              /></div>
              <div
                rubyEnd
                class="pane"
                ><ng-container [ngTemplateOutlet]="doc"
              /></div>
            </ruby-split-pane>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="No snap points">
        <ng-container *rubyLazy>
          <div
            class="frame"
            rubyShape
            data-layer="-1"
          >
            <ruby-split-pane
              [(size)]="free"
              [min]="96"
            >
              <div
                rubyStart
                class="pane"
                ><ng-container [ngTemplateOutlet]="fileList"
              /></div>
              <div
                rubyEnd
                class="pane"
                ><ng-container [ngTemplateOutlet]="doc"
              /></div>
            </ruby-split-pane>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Ticks at the start">
        <ng-container *rubyLazy>
          <div
            class="frame"
            rubyShape
            data-layer="-1"
          >
            <ruby-split-pane
              [(size)]="startTicks"
              [min]="96"
              [snaps]="stops"
              ticks="start"
            >
              <div
                rubyStart
                class="pane"
                ><ng-container [ngTemplateOutlet]="fileList"
              /></div>
              <div
                rubyEnd
                class="pane"
                ><ng-container [ngTemplateOutlet]="doc"
              /></div>
            </ruby-split-pane>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Nested">
        <ng-container *rubyLazy>
          <div
            class="frame tall"
            rubyShape
            data-layer="-1"
          >
            <ruby-split-pane
              [(size)]="outer"
              [min]="96"
              [snaps]="stops"
            >
              <div
                rubyStart
                class="pane"
                ><ng-container [ngTemplateOutlet]="fileList"
              /></div>
              <ruby-split-pane
                rubyEnd
                orientation="vertical"
                [(size)]="inner"
                [min]="72"
                [snaps]="[30, 50, 70]"
              >
                <div
                  rubyStart
                  class="pane"
                  ><ng-container [ngTemplateOutlet]="doc"
                /></div>
                <div
                  rubyEnd
                  class="pane"
                  ><ng-container [ngTemplateOutlet]="fileList"
                /></div>
              </ruby-split-pane>
            </ruby-split-pane>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          orientation: orientation(),
          ticks: ticks(),
          min: min(),
          collapsible: collapsible(),
          collapsed: collapsed(),
        }"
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
              (valueChange)="orientation.set($event ?? 'horizontal')"
              aria-label="Orientation"
          /></label>
          <label class="ctrl"
            >Ticks
            <ruby-select
              [options]="tickOptions"
              [value]="ticks()"
              (valueChange)="ticks.set($event ?? 'end')"
              aria-label="Ticks"
          /></label>
          <label class="ctrl"
            >Min
            <ruby-select
              [options]="minOptions"
              [value]="min()"
              (valueChange)="min.set($event ?? 96)"
              aria-label="Min"
          /></label>
          <ruby-switch [(checked)]="collapsible">Collapsible</ruby-switch>
          <ruby-switch [(checked)]="collapsed">Collapsed</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div
            class="frame playground"
            rubyShape
            data-layer="-1"
          >
            <ruby-split-pane
              [(size)]="size"
              [orientation]="orientation()"
              [min]="min()"
              [snaps]="stops"
              [ticks]="ticks()"
              [collapsible]="collapsible()"
              [(collapsed)]="collapsed"
            >
              <div
                rubyStart
                class="pane"
              >
                <ruby-scroll-area class="fill">
                  <ul class="files">
                    @for (f of files; track f) {
                      <li
                        ><ruby-icon [icon]="folder" />
                        <span class="ruby-truncate">{{ f }}</span></li
                      >
                    }
                  </ul>
                </ruby-scroll-area>
              </div>
              <div
                rubyEnd
                class="pane"
              >
                <ruby-scroll-area class="fill">
                  <div class="doc">
                    <ruby-icon [icon]="file" />
                    <p
                      >Split panes keep both sides at least their minimum size, also when the window
                      shrinks.</p
                    >
                  </div>
                </ruby-scroll-area>
              </div>
            </ruby-split-pane>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .frame {
      display: flex;
      width: 100%;
      height: 220px;
      border-radius: var(--r-card);
      overflow: clip;
    }
    .frame.tall {
      height: 340px;
    }
    .frame.playground {
      height: 300px;
    }
    .pane {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      padding: 6px;
    }
    .fill {
      flex: 1;
      border-radius: 14px;
    }
    .files {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin: 0;
      padding: 8px;
      list-style: none;
    }
    .files li {
      flex: none;
      display: flex;
      align-items: center;
      gap: 8px;
      height: 30px;
      color: var(--fg-2);
      font-size: 13px;
    }
    .files ruby-icon {
      color: var(--fg-3);
      font-size: 15px;
    }
    .doc {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 8px;
      color: var(--fg-2);
      font-size: 14px;
      line-height: 1.5;
    }
    .doc ruby-icon {
      color: var(--fg-3);
      font-size: 18px;
    }
    .doc p {
      margin: 0;
    }
  `,
})
export class ExtSplitPanePage {
  protected readonly files = FILES;
  protected readonly folder = rubyFolder;
  protected readonly file = rubyFileText;
  protected readonly stops = STOPS;
  protected readonly size = signal(34);
  protected readonly orientation = signal<RubySplitPaneOrientation>('horizontal');
  protected readonly ticks = signal<RubySplitPaneTicks>('end');
  protected readonly min = signal(96);
  protected readonly collapsible = signal(false);
  protected readonly collapsed = signal(false);
  protected readonly outer = signal(34);
  protected readonly inner = signal(50);
  protected readonly stacked = signal(50);
  protected readonly free = signal(34);
  protected readonly startTicks = signal(34);
  protected readonly orientationOptions = pickOptions<RubySplitPaneOrientation>([
    'horizontal',
    'vertical',
  ]);
  protected readonly tickOptions = pickOptions<RubySplitPaneTicks>(['end', 'start', 'none']);
  protected readonly minOptions = [48, 96, 160].map((value) => ({ value, label: `${value} px` }));
}
