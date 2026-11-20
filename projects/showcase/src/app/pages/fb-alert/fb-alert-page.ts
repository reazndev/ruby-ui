import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuAlert, RuAlertVariant, RuButton, RuStatus } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-alert-page',
  imports: [SC_KIT, RuAlert, RuButton],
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
    </sc-page>
  `,
  styles: `
    .stack { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; width: 100%; }
    .stack ru-alert:not([data-variant='compact']) { width: 100%; }
  `,
})
export class FbAlertPage {
  protected readonly variants: { variant: RuAlertVariant; label: string }[] = [
    { variant: 'block', label: 'Raised icon, default' },
    { variant: 'compact', label: 'One line' },
  ];
  protected readonly statuses: { status: RuStatus; heading: string; text: string }[] = [
    { status: 'info', heading: 'Read only', text: 'Ask an owner for edit access.' },
    { status: 'warning', heading: 'Unsaved changes', text: 'Leaving now discards them.' },
    { status: 'danger', heading: 'Key revoked', text: 'Requests with it now fail.' },
    { status: 'success', heading: 'Connected', text: 'GitHub syncs every push.' },
  ];
}
