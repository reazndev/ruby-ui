import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuVirtualItem, RuVirtualList } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { LOGS } from '../data-shared/demo-data';

@Component({
  selector: 'sc-data-virtual-list-page',
  imports: [SC_KIT, RuVirtualList, RuVirtualItem, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Virtual list" lede="10,000 rows, a few in the DOM.">
      <sc-versions>
        <sc-version name="Fading well" label='look="well", default'>
          <ru-virtual-list class="demo" [items]="logs" [itemSize]="34">
            <ng-template ruVirtualItem let-log><ng-container *ngTemplateOutlet="row; context: { $implicit: log }" /></ng-template>
          </ru-virtual-list>
        </sc-version>
        <sc-version name="Ground lines" label='look="lines"'>
          <ru-virtual-list class="demo" look="lines" [items]="logs" [itemSize]="34">
            <ng-template ruVirtualItem let-log><ng-container *ngTemplateOutlet="row; context: { $implicit: log }" /></ng-template>
          </ru-virtual-list>
        </sc-version>
      </sc-versions>
    </sc-page>
    <ng-template #row let-log>
      <span class="no">{{ log.id }}</span>
      <span class="at">{{ log.at }}</span>
      <span class="lvl" [attr.data-level]="log.level">{{ log.level }}</span>
      <span class="msg">{{ log.message }}</span>
    </ng-template>
  `,
  styles: `
    .demo { width: 100%; }
    .no { width: 5ch; color: var(--fg-3); text-align: right; }
    .at { color: var(--fg-3); }
    .lvl { width: 5ch; color: var(--fg-3); }
    .lvl[data-level='warn'] { color: var(--warning-fg); }
    .msg { min-width: 0; overflow: hidden; text-overflow: ellipsis; color: var(--fg); }
  `,
})
export class DataVirtualListPage {
  protected readonly logs = LOGS;
}
