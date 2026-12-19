import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type RubyBlockLayout, RubySiteFooter } from '@reazndev/ruby-ui/blocks';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { FOOTER } from '@showcase/pages/blk-shared/blk-data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-blk-footer-page',
  imports: [SC_KIT, RubySiteFooter, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Footer"
      lede="Link columns, a note and a theme toggle."
    >
      <sc-section title="Columns">
        <ruby-site-footer
          class="wide"
          [columns]="columns"
          note="© 2026 Ruby Labs"
        >
          <span
            rubyFooterBrand
            class="brand"
            ><i></i>Ruby</span
          >
        </ruby-site-footer>
      </sc-section>

      <sc-section title="Stacked">
        <ng-container *rubyLazy>
          <ruby-site-footer
            class="wide"
            [columns]="columns"
            note="© 2026 Ruby Labs"
            layout="stacked"
          >
            <span
              rubyFooterBrand
              class="brand"
              ><i></i>Ruby</span
            >
          </ruby-site-footer>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ layout: layout(), appearance: appearance() }"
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
              (valueChange)="layout.set($event ?? 'aside')"
              aria-label="Layout"
          /></label>
          <ruby-switch [(checked)]="appearance">Theme toggle</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-site-footer
            class="wide"
            [columns]="columns"
            note="© 2026 Ruby Labs"
            [layout]="layout()"
            [appearance]="appearance()"
          >
            <span
              rubyFooterBrand
              class="brand"
              ><i></i>Ruby</span
            >
          </ruby-site-footer>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide {
      width: 100%;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .brand i {
      width: 18px;
      height: 18px;
      border-radius: 6px;
      background: linear-gradient(var(--pri-top), var(--pri-bot));
    }
  `,
})
export class BlkFooterPage {
  protected readonly columns = FOOTER;
  protected readonly layout = signal<RubyBlockLayout>('aside');
  protected readonly appearance = signal(true);
  protected readonly layoutOptions = pickOptions<RubyBlockLayout>(['aside', 'stacked']);
}
