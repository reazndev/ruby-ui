import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyEmptyState, RubyEmptyStateVariant } from '@reazndev/ruby-ui/feedback';
import { rubyInbox, rubyPlus } from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-empty-state-page',
  imports: [SC_KIT, RubyEmptyState, RubyButton, RubyCard, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Empty state" lede="One icon, one line, one action.">
      <sc-versions>
        @for (v of variants; track v.variant) {
          <sc-version [name]="v.variant" [label]="v.label">
            <ruby-empty-state class="demo" [variant]="v.variant" [icon]="inbox" text="No issues yet">
              <button rubyButton size="sm" [variant]="v.variant === 'row' ? 'secondary' : 'primary'" [icon]="plus">New issue</button>
            </ruby-empty-state>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Live">
        <div class="controls">
          <ruby-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'well')" aria-label="Variant">
            <button rubyToggle="well">well</button>
            <button rubyToggle="badge">badge</button>
            <button rubyToggle="row">row</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="showAction">Action</ruby-switch>
          <ruby-switch [(checked)]="inCard">Inside card</ruby-switch>
        </div>
        <div class="live-wrap">
          @if (inCard()) {
            <ruby-card>
              <ruby-empty-state class="demo" [variant]="variant()" [icon]="inbox" text="No deployments match this filter yet">
                @if (showAction()) {
                  <button rubyButton size="sm" [variant]="variant() === 'row' ? 'secondary' : 'primary'" [icon]="plus">New deploy</button>
                }
              </ruby-empty-state>
            </ruby-card>
          } @else {
            <ruby-empty-state class="demo" [variant]="variant()" [icon]="inbox" text="No deployments match this filter yet">
              @if (showAction()) {
                <button rubyButton size="sm" [variant]="variant() === 'row' ? 'secondary' : 'primary'" [icon]="plus">New deploy</button>
              }
            </ruby-empty-state>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; }
    .live-wrap { width: 100%; max-width: 520px; }
  `,
})
export class FbEmptyStatePage {
  protected readonly inbox = rubyInbox;
  protected readonly plus = rubyPlus;
  protected readonly variant = signal<RubyEmptyStateVariant>('row');
  protected readonly showAction = signal(true);
  protected readonly inCard = signal(true);
  protected readonly variants: { variant: RubyEmptyStateVariant; label: string }[] = [
    { variant: 'well', label: 'Recessed well, default' },
    { variant: 'badge', label: 'Raised badge' },
    { variant: 'row', label: 'Single row' },
  ];
}
