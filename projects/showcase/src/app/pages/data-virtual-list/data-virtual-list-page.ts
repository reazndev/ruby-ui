import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubyVirtualItem,
  RubyVirtualList,
  type RubyVirtualListAnchor,
  type RubyVirtualListLook,
} from '@reazndev/ruby-ui/data';
import { RubyScrollFade } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

import { LOGS } from './demo-logs';

@Component({
  selector: 'sc-data-virtual-list-page',
  imports: [
    SC_KIT,
    RubyVirtualList,
    RubyVirtualItem,
    RubySwitch,
    RubySelect,
    RubyScrollFade,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Virtual list"
      lede="10,000 rows, a few in the DOM."
    >
      <sc-versions>
        <sc-version
          name="Fading well"
          label='look="well", default'
        >
          <ng-container *ngTemplateOutlet="list; context: { look: 'well' }" />
        </sc-version>
        <sc-version
          name="Ground lines"
          label='look="lines"'
        >
          <ng-container *ngTemplateOutlet="list; context: { look: 'lines' }" />
        </sc-version>
      </sc-versions>

      <sc-section title="Row heights">
        <ng-container *rubyLazy>
          <ruby-virtual-list
            class="demo try"
            [items]="logs"
            [itemSize]="28"
          >
            <ng-template
              rubyVirtualItem
              let-log
              ><ng-container *ngTemplateOutlet="row; context: { $implicit: log }"
            /></ng-template>
          </ruby-virtual-list>
          <ruby-virtual-list
            class="demo try"
            [items]="logs"
            [itemSize]="44"
          >
            <ng-template
              rubyVirtualItem
              let-log
              ><ng-container *ngTemplateOutlet="row; context: { $implicit: log }"
            /></ng-template>
          </ruby-virtual-list>
        </ng-container>
      </sc-section>

      <sc-section title="Empty">
        <ng-container *rubyLazy>
          <ruby-virtual-list
            class="demo try"
            [items]="[]"
            [itemSize]="34"
          >
            <ng-template
              rubyVirtualItem
              let-log
              ><ng-container *ngTemplateOutlet="row; context: { $implicit: log }"
            /></ng-template>
          </ruby-virtual-list>
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-virtual-list
            class="demo try"
            [items]="logs"
            [itemSize]="34"
            loading
          >
            <ng-template
              rubyVirtualItem
              let-log
              ><ng-container *ngTemplateOutlet="row; context: { $implicit: log }"
            /></ng-template>
          </ruby-virtual-list>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          look: look(),
          itemSize: itemSize(),
          anchor: anchor(),
          reachThreshold: reachThreshold(),
          loading: loading(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'well')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >Row height
            <ruby-select
              [options]="sizeOptions"
              [value]="itemSize()"
              (valueChange)="itemSize.set($event ?? 34)"
              aria-label="Row height"
          /></label>
          <label class="ctrl"
            >Anchor
            <ruby-select
              [options]="anchorOptions"
              [value]="anchor()"
              (valueChange)="anchor.set($event ?? 'top')"
              aria-label="Anchor"
          /></label>
          <label class="ctrl"
            >Reach threshold
            <ruby-select
              [options]="thresholdOptions"
              [value]="reachThreshold()"
              (valueChange)="reachThreshold.set($event ?? 200)"
              aria-label="Reach threshold"
          /></label>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-virtual-list
            class="demo try"
            [items]="logs"
            [look]="look()"
            [itemSize]="itemSize()"
            [anchor]="anchor()"
            [reachThreshold]="reachThreshold()"
            [loading]="loading()"
          >
            <ng-template
              rubyVirtualItem
              let-log
            >
              <span class="no">{{ log.id }}</span>
              <span class="at">{{ log.at }}</span>
              <span
                class="lvl"
                [attr.data-level]="log.level"
                >{{ log.level }}</span
              >
              <span
                class="msg"
                rubyScrollFade
                >{{ log.message }}</span
              >
            </ng-template>
          </ruby-virtual-list>
        </ng-container>
      </sc-section>
    </sc-page>

    <ng-template
      #list
      let-look="look"
    >
      <ruby-virtual-list
        class="demo"
        [look]="look"
        [items]="logs"
        [itemSize]="34"
      >
        <ng-template
          rubyVirtualItem
          let-log
          ><ng-container *ngTemplateOutlet="row; context: { $implicit: log }"
        /></ng-template>
      </ruby-virtual-list>
    </ng-template>
    <ng-template
      #row
      let-log
    >
      <span class="no">{{ log.id }}</span>
      <span class="at">{{ log.at }}</span>
      <span
        class="lvl"
        [attr.data-level]="log.level"
        >{{ log.level }}</span
      >
      <span
        class="msg"
        rubyScrollFade
        >{{ log.message }}</span
      >
    </ng-template>
  `,
  styles: `
    .demo {
      width: 100%;
    }
    .try {
      max-width: 560px;
    }
    .no {
      width: 5ch;
      color: var(--fg-3);
      text-align: right;
    }
    .at {
      color: var(--fg-3);
    }
    .lvl {
      width: 5ch;
      color: var(--fg-3);
    }
    .lvl[data-level='warn'] {
      color: var(--warning-fg);
    }
    .msg {
      min-width: 0;
      overflow: hidden;
      color: var(--fg);
    }
  `,
})
export class DataVirtualListPage {
  protected readonly logs = LOGS;
  protected readonly look = signal<RubyVirtualListLook>('well');
  protected readonly itemSize = signal(34);
  protected readonly anchor = signal<RubyVirtualListAnchor>('top');
  protected readonly reachThreshold = signal(200);
  protected readonly loading = signal(false);
  protected readonly lookOptions = pickOptions<RubyVirtualListLook>(['well', 'lines']);
  protected readonly sizeOptions = [28, 34, 44].map((value) => ({
    value,
    label: `${value} px`,
  }));
  protected readonly anchorOptions = pickOptions<RubyVirtualListAnchor>(['top', 'bottom']);
  protected readonly thresholdOptions = [100, 200, 400].map((value) => ({
    value,
    label: `${value} px`,
  }));
}
