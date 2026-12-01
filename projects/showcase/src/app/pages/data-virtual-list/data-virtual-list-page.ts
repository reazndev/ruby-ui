import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuButton, RuSegmented, RuToggle, RuVirtualItem, RuVirtualList, RuVirtualListLook, ruRotateCw } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { LOGS } from '../data-shared/demo-data';
import { demoLoad } from '../data-shared/demo-load';

@Component({
  selector: 'sc-data-virtual-list-page',
  imports: [SC_KIT, RuVirtualList, RuVirtualItem, RuButton, RuSegmented, RuToggle, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Virtual list" lede="10,000 rows, a few in the DOM.">
      <sc-versions>
        <sc-version name="Fading well" label='look="well", default'>
          <ng-container *ngTemplateOutlet="list; context: { look: 'well' }" />
        </sc-version>
        <sc-version name="Ground lines" label='look="lines"'>
          <ng-container *ngTemplateOutlet="list; context: { look: 'lines' }" />
        </sc-version>
      </sc-versions>

      <sc-section title="Try it">
        <div class="controls">
          <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'well')" aria-label="Look">
            <button ruToggle="well">Well</button>
            <button ruToggle="lines">Lines</button>
          </ru-segmented>
          <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 34)" aria-label="Row height">
            <button [ruToggle]="28">28 px</button>
            <button [ruToggle]="34">34 px</button>
            <button [ruToggle]="44">44 px</button>
          </ru-segmented>
          <ru-segmented [value]="load.rows()" (valueChange)="load.rows.set($event ?? 'data')" aria-label="Rows">
            <button ruToggle="data">10,000 rows</button>
            <button ruToggle="empty">Empty</button>
          </ru-segmented>
          <button ruButton [icon]="reloadIcon" [disabled]="load.loading()" (click)="load.reload()">Reload</button>
        </div>
        <ru-virtual-list class="demo try" [look]="look()" [itemSize]="size()" [items]="load.items()" [loading]="load.loading()">
          <ng-template ruVirtualItem let-log><ng-container *ngTemplateOutlet="row; context: { $implicit: log }" /></ng-template>
        </ru-virtual-list>
      </sc-section>
    </sc-page>

    <ng-template #list let-look="look">
      <ru-virtual-list class="demo" [look]="look" [items]="logs" [itemSize]="34">
        <ng-template ruVirtualItem let-log><ng-container *ngTemplateOutlet="row; context: { $implicit: log }" /></ng-template>
      </ru-virtual-list>
    </ng-template>
    <ng-template #row let-log>
      <span class="no">{{ log.id }}</span>
      <span class="at">{{ log.at }}</span>
      <span class="lvl" [attr.data-level]="log.level">{{ log.level }}</span>
      <span class="msg">{{ log.message }}</span>
    </ng-template>
  `,
  styles: `
    .demo { width: 100%; }
    .try { max-width: 560px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; width: 100%; }
    .no { width: 5ch; color: var(--fg-3); text-align: right; }
    .at { color: var(--fg-3); }
    .lvl { width: 5ch; color: var(--fg-3); }
    .lvl[data-level='warn'] { color: var(--warning-fg); }
    .msg { min-width: 0; overflow: hidden; text-overflow: ellipsis; color: var(--fg); }
  `,
})
export class DataVirtualListPage {
  protected readonly logs = LOGS;
  protected readonly reloadIcon = ruRotateCw;
  protected readonly look = signal<RuVirtualListLook>('well');
  protected readonly size = signal(34);
  protected readonly load = demoLoad(LOGS);
}
