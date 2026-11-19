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
    <sc-page title="Split pane" lede="Drag, use the arrows, or double-click to reset.">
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

      <sc-versions>
        <sc-version name="A" label="Pill grip">
          <ru-split-pane class="demo" [(size)]="a" [min]="96">
            <div ruStart class="pane" ruShape data-layer="1"><ng-container [ngTemplateOutlet]="fileList" /></div>
            <div ruEnd class="pane" ruShape data-layer="1"><ng-container [ngTemplateOutlet]="doc" /></div>
          </ru-split-pane>
        </sc-version>
        <sc-version name="B" label="Hairline">
          <div class="frame" ruShape data-layer="1">
            <ru-split-pane class="demo" look="line" [(size)]="b" [min]="96">
              <div ruStart class="pane flat"><ng-container [ngTemplateOutlet]="fileList" /></div>
              <div ruEnd class="pane flat"><ng-container [ngTemplateOutlet]="doc" /></div>
            </ru-split-pane>
          </div>
        </sc-version>
        <sc-version name="C" label="Snap stops">
          <ru-split-pane class="demo" [(size)]="c" [min]="72" [snaps]="[25, 50, 75]">
            <div ruStart class="pane" ruShape data-layer="1"><ng-container [ngTemplateOutlet]="fileList" /></div>
            <div ruEnd class="pane" ruShape data-layer="1"><ng-container [ngTemplateOutlet]="doc" /></div>
          </ru-split-pane>
        </sc-version>
      </sc-versions>

      <sc-section title="Vertical">
        <ru-split-pane class="demo tall" orientation="vertical" [(size)]="v" [min]="72">
          <div ruStart class="pane" ruShape data-layer="1"><ng-container [ngTemplateOutlet]="doc" /></div>
          <div ruEnd class="pane" ruShape data-layer="-1"><ng-container [ngTemplateOutlet]="fileList" /></div>
        </ru-split-pane>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { height: 220px; }
    .demo.tall { height: 320px; max-width: 520px; }
    .frame { border-radius: var(--r-card); overflow: clip; }
    .pane { box-sizing: border-box; display: flex; flex-direction: column; border-radius: var(--r-card); padding: 14px; }
    .pane > * { flex: 1; min-height: 0; overflow: auto; }
    .pane.flat { border-radius: 0; }
    .files { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0; list-style: none; }
    .files li { display: flex; align-items: center; gap: 8px; height: 30px; color: var(--fg-2); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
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
  protected readonly a = signal(38);
  protected readonly b = signal(34);
  protected readonly c = signal(25);
  protected readonly v = signal(50);
}
