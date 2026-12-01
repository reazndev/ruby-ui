import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAlert, RuAlertVariant, RuButton, RuSegmented, RuStatus, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-alert-page',
  imports: [SC_KIT, RuAlert, RuButton, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Inline alert" lede="A message inside content, in a recessed field with the status icon.">
      <sc-versions>
        @for (v of variants; track v.variant) {
          <sc-version [name]="v.variant" [label]="v.label">
            <div class="stack">
              @for (s of statuses; track s.status) {
                <ru-alert [variant]="v.variant" [status]="s.status" [heading]="s.heading">
                  {{ s.text }}
                  @if (v.variant === 'compact' && s.status === 'warning') {
                    <button ruButton size="sm" variant="ghost" ruAlertAction>Review</button>
                  }
                </ru-alert>
              }
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Live">
        <div class="controls">
          <ru-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'block')" aria-label="Variant">
            <button ruToggle="block">block</button>
            <button ruToggle="compact">compact</button>
          </ru-segmented>
          <ru-segmented [value]="status()" (valueChange)="status.set($event ?? 'warning')" aria-label="Status">
            @for (s of statuses; track s.status) {
              <button [ruToggle]="s.status">{{ s.status }}</button>
            }
          </ru-segmented>
          <ru-switch [(checked)]="showHeading">Heading</ru-switch>
          <ru-switch [(checked)]="showAction">Action</ru-switch>
        </div>
        <div class="live-box">
          <ru-alert [variant]="variant()" [status]="status()" [heading]="showHeading() ? 'Unsaved changes' : undefined">
            Leaving now discards edits made since the last publish.
            @if (showAction()) {
              <button ruButton size="sm" variant="ghost" ruAlertAction>Review</button>
            }
          </ru-alert>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .stack { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; width: 100%; }
    .stack ru-alert:not([data-variant='compact']) { width: 100%; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; }
    .live-box { width: 100%; max-width: 560px; }
  `,
})
export class FbAlertPage {
  protected readonly variant = signal<RuAlertVariant>('block');
  protected readonly status = signal<RuStatus>('warning');
  protected readonly showHeading = signal(true);
  protected readonly showAction = signal(true);

  protected readonly variants: { variant: RuAlertVariant; label: string }[] = [
    { variant: 'block', label: 'Raised icon, default' },
    { variant: 'compact', label: 'One line' },
  ];
  protected readonly statuses: { status: RuStatus; heading: string; text: string }[] = [
    { status: 'info', heading: 'Read only', text: 'Ask an owner for edit access.' },
    { status: 'warning', heading: 'Unsaved changes', text: 'Leaving now discards them.' },
    { status: 'danger', heading: 'Key revoked', text: 'Requests with it now fail.' },
    { status: 'success', heading: 'Connected', text: 'GitHub syncs every push.' },
    { status: 'neutral', heading: 'Archived', text: 'No new events are recorded.' },
  ];
}
