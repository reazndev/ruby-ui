import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyEmptyState, type RubyEmptyStateVariant } from '@reazndev/ruby-ui/feedback';
import { rubyInbox, rubyPlus } from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-fb-empty-state-page',
  imports: [SC_KIT, RubyEmptyState, RubyButton, RubyCard, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Empty state"
      lede="One icon, one line, one action."
    >
      @for (v of variants; track v.variant) {
        <sc-section [title]="v.title">
          <ruby-empty-state
            class="demo"
            [variant]="v.variant"
            [icon]="inbox"
            text="No issues yet"
          >
            <button
              rubyButton
              size="sm"
              [variant]="v.variant === 'row' ? 'secondary' : 'primary'"
              [icon]="plus"
              >New issue</button
            >
          </ruby-empty-state>
        </sc-section>
      }

      <sc-section title="Inside card">
        <ng-container *rubyLazy>
          <ruby-card class="demo">
            <ruby-empty-state
              class="demo"
              variant="row"
              [icon]="inbox"
              text="No deployments match this filter yet"
            >
              <button
                rubyButton
                size="sm"
                variant="secondary"
                [icon]="plus"
                >New deploy</button
              >
            </ruby-empty-state>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Without action">
        <ng-container *rubyLazy>
          <ruby-empty-state
            class="demo"
            variant="row"
            [icon]="inbox"
            text="No issues yet"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ variant: variant() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'well')"
              aria-label="Variant"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-empty-state
            class="demo"
            [variant]="variant()"
            [icon]="inbox"
            text="No issues yet"
          >
            <button
              rubyButton
              size="sm"
              variant="primary"
              [icon]="plus"
              >New issue</button
            >
          </ruby-empty-state>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo {
      width: 100%;
    }
  `,
})
export class FbEmptyStatePage {
  protected readonly inbox = rubyInbox;
  protected readonly plus = rubyPlus;
  protected readonly variant = signal<RubyEmptyStateVariant>('well');
  protected readonly variantOptions = pickOptions<RubyEmptyStateVariant>(['well', 'badge', 'row']);
  protected readonly variants: Array<{ variant: RubyEmptyStateVariant; title: string }> = [
    { variant: 'well', title: 'Well' },
    { variant: 'badge', title: 'Badge' },
    { variant: 'row', title: 'Row' },
  ];
}
