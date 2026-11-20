import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RuIcon, RuShape, RuSplitPane, ruFileText, ruFolder } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const FILES = ['button.ts', 'chip.ts', 'field.scss', 'shape.ts', 'motion.ts'];

@Component({
  selector: 'sc-ext-split-pane-page',
  imports: [SC_KIT, NgTemplateOutlet, RuSplitPane, RuShape, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Split pane" lede="Drag, use the arrows, or double-click to reset. The grip shows the split while you drag.">
      <ng-template #fileList>
        <ul class="files">
          @for (f of files; track f) {
            <li><ru-icon [icon]="folder" /> {{ f }}</li>
          }
        </ul>
      </ng-template>
      <ng-template #doc>
        <div class="doc">
          <ru-icon [icon]="file" />
          <p>Split panes keep both sides at least their minimum size, also when the window shrinks.</p>
        </div>
      </ng-template>

      <sc-section title="Hairline">
        <div class="frame" ruShape data-layer="1">
          <ru-split-pane [(size)]="free" [min]="96">
            <div ruStart class="pane"><ng-container [ngTemplateOutlet]="fileList" /></div>
            <div ruEnd class="pane"><ng-container [ngTemplateOutlet]="doc" /></div>
          </ru-split-pane>
        </div>
      </sc-section>

      <sc-section title="Snap points, ticks at the bottom">
        <div class="frame" ruShape data-layer="1">
          <ru-split-pane [(size)]="snapped" [min]="72" [snaps]="stops">
            <div ruStart class="pane"><ng-container [ngTemplateOutlet]="fileList" /></div>
            <div ruEnd class="pane"><ng-container [ngTemplateOutlet]="doc" /></div>
          </ru-split-pane>
        </div>
      </sc-section>

      <sc-section title="Ticks at the top">
        <div class="frame" ruShape data-layer="1">
          <ru-split-pane [(size)]="top" [min]="72" [snaps]="stops" ticks="start">
            <div ruStart class="pane"><ng-container [ngTemplateOutlet]="fileList" /></div>
            <div ruEnd class="pane"><ng-container [ngTemplateOutlet]="doc" /></div>
          </ru-split-pane>
        </div>
      </sc-section>

      <sc-section title="Snap points without ticks">
        <div class="frame" ruShape data-layer="1">
          <ru-split-pane [(size)]="hidden" [min]="72" [snaps]="stops" ticks="none">
            <div ruStart class="pane"><ng-container [ngTemplateOutlet]="fileList" /></div>
            <div ruEnd class="pane"><ng-container [ngTemplateOutlet]="doc" /></div>
          </ru-split-pane>
        </div>
      </sc-section>

      <sc-section title="Vertical">
        <div class="frame tall" ruShape data-layer="1">
          <ru-split-pane orientation="vertical" [(size)]="v" [min]="72" [snaps]="[30, 50, 70]">
            <div ruStart class="pane"><ng-container [ngTemplateOutlet]="doc" /></div>
            <div ruEnd class="pane"><ng-container [ngTemplateOutlet]="fileList" /></div>
          </ru-split-pane>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .frame { display: flex; width: 100%; height: 220px; border-radius: var(--r-card); overflow: clip; }
    .frame.tall { height: 320px; max-width: 520px; }
    .pane { box-sizing: border-box; display: flex; flex-direction: column; padding: 14px; }
    .pane > * { flex: 1; min-height: 0; overflow: auto; }
    .files { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0; list-style: none; }
    .files li { flex: none; display: flex; align-items: center; gap: 8px; height: 30px; color: var(--fg-2); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .files ru-icon { color: var(--fg-3); font-size: 15px; }
    .doc { display: flex; flex-direction: column; gap: 10px; color: var(--fg-2); font-size: 14px; line-height: 1.5; }
    .doc ru-icon { color: var(--fg-3); font-size: 18px; }
    .doc p { margin: 0; }
  `,
})
export class ExtSplitPanePage {
  protected readonly files = FILES;
  protected readonly folder = ruFolder;
  protected readonly file = ruFileText;
  protected readonly stops = [25, 50, 75];
  protected readonly free = signal(34);
  protected readonly snapped = signal(25);
  protected readonly top = signal(50);
  protected readonly hidden = signal(75);
  protected readonly v = signal(50);
}
