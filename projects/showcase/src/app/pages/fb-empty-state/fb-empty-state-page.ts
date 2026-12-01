import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuButton, RuCard, RuEmptyState, RuEmptyStateVariant, RuSegmented, RuSwitch, RuToggle, ruInbox, ruPlus } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-empty-state-page',
  imports: [SC_KIT, RuEmptyState, RuButton, RuCard, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Empty state" lede="One icon, one line, one action.">
      <sc-versions>
        @for (v of variants; track v.variant) {
          <sc-version [name]="v.variant" [label]="v.label">
            <ru-empty-state class="demo" [variant]="v.variant" [icon]="inbox" text="No issues yet">
              <button ruButton size="sm" [variant]="v.variant === 'row' ? 'secondary' : 'primary'" [icon]="plus">New issue</button>
            </ru-empty-state>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Live">
        <div class="controls">
          <ru-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'well')" aria-label="Variant">
            <button ruToggle="well">well</button>
            <button ruToggle="badge">badge</button>
            <button ruToggle="row">row</button>
          </ru-segmented>
          <ru-switch [(checked)]="showAction">Action</ru-switch>
          <ru-switch [(checked)]="inCard">Inside card</ru-switch>
        </div>
        <div class="live-wrap">
          @if (inCard()) {
            <ru-card>
              <ru-empty-state class="demo" [variant]="variant()" [icon]="inbox" text="No deployments match this filter yet">
                @if (showAction()) {
                  <button ruButton size="sm" [variant]="variant() === 'row' ? 'secondary' : 'primary'" [icon]="plus">New deploy</button>
                }
              </ru-empty-state>
            </ru-card>
          } @else {
            <ru-empty-state class="demo" [variant]="variant()" [icon]="inbox" text="No deployments match this filter yet">
              @if (showAction()) {
                <button ruButton size="sm" [variant]="variant() === 'row' ? 'secondary' : 'primary'" [icon]="plus">New deploy</button>
              }
            </ru-empty-state>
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
  protected readonly inbox = ruInbox;
  protected readonly plus = ruPlus;
  protected readonly variant = signal<RuEmptyStateVariant>('row');
  protected readonly showAction = signal(true);
  protected readonly inCard = signal(true);
  protected readonly variants: { variant: RuEmptyStateVariant; label: string }[] = [
    { variant: 'well', label: 'Recessed well, default' },
    { variant: 'badge', label: 'Raised badge' },
    { variant: 'row', label: 'Single row' },
  ];
}
