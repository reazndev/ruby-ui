import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyDescriptionList } from '@reazndev/ruby-ui/display';
import { RubyCard, RubySection } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-lay-section-page',
  imports: [LAY_IMPORTS, NgTemplateOutlet, RubySection, RubyCard, RubyDescriptionList, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Section"
      lede="Heading, one line and content. Type and spacing only."
    >
      <sc-versions>
        <sc-version
          name="Stacked"
          label="default"
        >
          <ruby-section
            class="demo-wide"
            heading="Billing"
            description="Plan, seats and invoices."
          >
            <ng-container *ngTemplateOutlet="body" />
          </ruby-section>
        </sc-version>
      </sc-versions>

      <sc-section title="Aside">
        <ng-container *rubyLazy>
          <ruby-section
            class="demo-wide"
            layout="aside"
            heading="Billing"
            description="Plan, seats and invoices."
          >
            <ng-container *ngTemplateOutlet="body" />
          </ruby-section>
        </ng-container>
      </sc-section>

      <sc-section title="Group size">
        <ng-container *rubyLazy>
          <ruby-section
            class="demo-wide"
            size="sm"
            heading="Seats"
            description="Who can sign in to this workspace."
          >
            <ng-container *ngTemplateOutlet="body" />
          </ruby-section>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ layout: layout(), size: size() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Layout
            <ruby-select
              [options]="layoutOptions"
              [value]="layout()"
              (valueChange)="layout.set($event ?? 'stacked')"
              aria-label="Layout"
          /></label>
          <label class="ctrl"
            >Size
            <ruby-select
              [options]="sizeOptions"
              [value]="size()"
              (valueChange)="size.set($event ?? 'md')"
              aria-label="Size"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-section
            class="demo-wide"
            [layout]="layout()"
            [size]="size()"
            heading="Billing"
            description="Plan, seats and invoices."
          >
            <ruby-card>
              <ruby-description-list surface="none">
                <div><dt>Plan</dt><dd>Pro, yearly</dd></div>
                <div><dt>Seats</dt><dd>18 of 25</dd></div>
              </ruby-description-list>
            </ruby-card>
          </ruby-section>
        </ng-container>
      </sc-section>
    </sc-page>

    <ng-template #body>
      <ruby-card>
        <ruby-description-list surface="none">
          <div><dt>Plan</dt><dd>Pro, yearly</dd></div>
          <div><dt>Seats</dt><dd>18 of 25</dd></div>
          <div><dt>Next invoice</dt><dd>Dec 1</dd></div>
        </ruby-description-list>
      </ruby-card>
    </ng-template>
  `,
  styles: [LAY_STYLES],
})
export class LaySectionPage {
  protected readonly layout = signal<'stacked' | 'aside'>('stacked');
  protected readonly size = signal<'md' | 'sm'>('md');
  protected readonly layoutOptions = pickOptions<'stacked' | 'aside'>(['stacked', 'aside']);
  protected readonly sizeOptions = pickOptions<'md' | 'sm'>(['md', 'sm']);
}
