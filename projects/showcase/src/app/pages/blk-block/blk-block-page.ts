import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import {
  RubyBlock,
  type RubyBlockAlign,
  type RubyBlockLayout,
  RubyProjectGrid,
} from '@reazndev/ruby-ui/blocks';
import { RubyAccordionImports } from '@reazndev/ruby-ui/display';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { FAQ, PROJECTS } from '@showcase/pages/blk-shared/blk-data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-blk-block-page',
  imports: [SC_KIT, RubyBlock, RubyAccordionImports, RubyProjectGrid, RubyButton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Block frame"
      lede="The frame under every page section: eyebrow, heading and lede above any content."
    >
      <sc-versions>
        <sc-version
          name="stacked"
          label="Stacked, default"
        >
          <ruby-block
            class="wide"
            eyebrow="Work"
            heading="Selected projects"
            lede="Recent launches, built on the same parts."
          >
            <ruby-project-grid [projects]="projects" />
          </ruby-block>
        </sc-version>
      </sc-versions>

      <sc-section title="Aside">
        <ruby-block
          class="wide"
          layout="aside"
          heading="Questions"
          lede="Short answers to what people ask first."
        >
          <ruby-accordion>
            @for (item of faq; track item.question; let i = $index) {
              <ruby-accordion-item
                [value]="i"
                [title]="item.question"
                >{{ item.answer }}</ruby-accordion-item
              >
            }
          </ruby-accordion>
        </ruby-block>
      </sc-section>

      <sc-section title="Action under the heading">
        <ruby-block
          class="wide"
          layout="aside"
          eyebrow="Work"
          heading="Selected projects"
          lede="Recent launches."
        >
          <a
            rubyBlockHead
            rubyButton
            variant="ghost"
            href="#"
            >All projects</a
          >
          <ruby-project-grid [projects]="projects" />
        </ruby-block>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ layout: layout(), align: align() }"
      >
        <div class="controls">
          <label class="ctrl"
            >Layout
            <ruby-select
              [options]="layoutOptions"
              [value]="layout()"
              (valueChange)="layout.set($event ?? 'stacked')"
              aria-label="Layout"
          /></label>
          <label class="ctrl"
            >Align
            <ruby-select
              [options]="alignOptions"
              [value]="align()"
              (valueChange)="align.set($event ?? 'center')"
              aria-label="Align"
          /></label>
        </div>
        <ruby-block
          class="wide"
          eyebrow="Questions"
          heading="Before you start"
          lede="Short answers to what people ask first."
          [layout]="layout()"
          [align]="align()"
        >
          <ruby-accordion>
            @for (item of faq; track item.question; let i = $index) {
              <ruby-accordion-item
                [value]="i"
                [title]="item.question"
                >{{ item.answer }}</ruby-accordion-item
              >
            }
          </ruby-accordion>
        </ruby-block>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide {
      width: 100%;
    }
  `,
})
export class BlkBlockPage {
  protected readonly faq = FAQ;
  protected readonly projects = PROJECTS;
  protected readonly layout = signal<RubyBlockLayout>('stacked');
  protected readonly align = signal<RubyBlockAlign>('center');
  protected readonly layoutOptions = pickOptions<RubyBlockLayout>(['stacked', 'aside']);
  protected readonly alignOptions = pickOptions<RubyBlockAlign>(['center', 'start']);
}
