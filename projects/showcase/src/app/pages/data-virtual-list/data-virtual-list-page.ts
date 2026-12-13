import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyVirtualItem, RubyVirtualList, RubyVirtualListLook } from '@reazndev/ruby-ui/data';
import { rubyRotateCw } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';
import { LOGS } from '../data-shared/demo-data';
import { demoLoad } from '../data-shared/demo-load';

@Component({
  selector: 'sc-data-virtual-list-page',
  imports: [SC_KIT, RubyVirtualList, RubyVirtualItem, RubyButton, RubySegmented, RubyToggle, NgTemplateOutlet],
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
          <ruby-segmented [value]="look()" (valueChange)="look.set($event ?? 'well')" aria-label="Look">
            <button rubyToggle="well">Well</button>
            <button rubyToggle="lines">Lines</button>
          </ruby-segmented>
          <ruby-segmented [value]="size()" (valueChange)="size.set($event ?? 34)" aria-label="Row height">
            <button [rubyToggle]="28">28 px</button>
            <button [rubyToggle]="34">34 px</button>
            <button [rubyToggle]="44">44 px</button>
          </ruby-segmented>
          <ruby-segmented [value]="load.rows()" (valueChange)="load.rows.set($event ?? 'data')" aria-label="Rows">
            <button rubyToggle="data">10,000 rows</button>
            <button rubyToggle="empty">Empty</button>
          </ruby-segmented>
          <button rubyButton [icon]="reloadIcon" [disabled]="load.loading()" (click)="load.reload()">Reload</button>
        </div>
        <ruby-virtual-list class="demo try" [look]="look()" [itemSize]="size()" [items]="load.items()" [loading]="load.loading()">
          <ng-template rubyVirtualItem let-log><ng-container *ngTemplateOutlet="row; context: { $implicit: log }" /></ng-template>
        </ruby-virtual-list>
      </sc-section>
    </sc-page>

    <ng-template #list let-look="look">
      <ruby-virtual-list class="demo" [look]="look" [items]="logs" [itemSize]="34">
        <ng-template rubyVirtualItem let-log><ng-container *ngTemplateOutlet="row; context: { $implicit: log }" /></ng-template>
      </ruby-virtual-list>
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
  protected readonly reloadIcon = rubyRotateCw;
  protected readonly look = signal<RubyVirtualListLook>('well');
  protected readonly size = signal(34);
  protected readonly load = demoLoad(LOGS);
}
