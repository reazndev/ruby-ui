import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import {
  type RubyBlockAlign,
  type RubyBlockLayout,
  RubyCtaBand,
  type RubyCtaLook,
} from '@reazndev/ruby-ui/blocks';
import { rubyArrowRight } from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-blk-cta-page',
  imports: [SC_KIT, RubyCtaBand, RubyButton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Call to action"
      lede="The closing band of a page: one heading, one line, one primary action."
    >
      <sc-versions>
        <sc-version
          name="well"
          label="Recessed band, default"
        >
          <ruby-cta-band
            class="wide"
            heading="Start building today"
            lede="Free while you try it. No card needed."
          >
            <a
              rubyButton
              variant="primary"
              size="lg"
              href="#"
              [iconEnd]="arrow"
              >Get started</a
            >
          </ruby-cta-band>
        </sc-version>
      </sc-versions>

      <sc-section title="Ruby band">
        <ng-container *rubyLazy>
          <ruby-cta-band
            class="wide"
            look="ruby"
            heading="Start building today"
            lede="Free while you try it. No card needed."
          >
            <a
              rubyButton
              variant="secondary"
              size="lg"
              href="#"
              [iconEnd]="arrow"
              >Get started</a
            >
          </ruby-cta-band>
        </ng-container>
      </sc-section>

      <sc-section title="Aside">
        <ng-container *rubyLazy>
          <ruby-cta-band
            class="wide"
            layout="aside"
            heading="Start building today"
            lede="Free while you try it. No card needed."
          >
            <a
              rubyButton
              variant="primary"
              size="lg"
              href="#"
              [iconEnd]="arrow"
              >Get started</a
            >
          </ruby-cta-band>
        </ng-container>
      </sc-section>

      <sc-section title="Start aligned">
        <ng-container *rubyLazy>
          <ruby-cta-band
            class="wide"
            align="start"
            heading="Start building today"
            lede="Free while you try it. No card needed."
          >
            <a
              rubyButton
              variant="primary"
              size="lg"
              href="#"
              [iconEnd]="arrow"
              >Get started</a
            >
          </ruby-cta-band>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ look: look(), layout: layout(), align: align() }"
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
        <ng-container *rubyLazy>
          <ruby-cta-band
            class="wide"
            [look]="look()"
            [layout]="layout()"
            [align]="align()"
            heading="Start building today"
            lede="Free while you try it. No card needed."
          >
            <a
              rubyButton
              variant="primary"
              size="lg"
              href="#"
              [iconEnd]="arrow"
              >Get started</a
            >
          </ruby-cta-band>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide {
      width: 100%;
    }
  `,
})
export class BlkCtaPage {
  protected readonly arrow = rubyArrowRight;
  protected readonly look = signal<RubyCtaLook>('well');
  protected readonly layout = signal<RubyBlockLayout>('stacked');
  protected readonly align = signal<RubyBlockAlign>('center');
  protected readonly lookOptions = pickOptions<RubyCtaLook>(['well', 'ruby']);
  protected readonly layoutOptions = pickOptions<RubyBlockLayout>(['stacked', 'aside']);
  protected readonly alignOptions = pickOptions<RubyBlockAlign>(['center', 'start']);
}
