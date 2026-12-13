import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyAlert, RubyAlertVariant, RubyStatus } from '@reazndev/ruby-ui/feedback';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-alert-page',
  imports: [SC_KIT, RubyAlert, RubyButton, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Inline alert" lede="A message inside content, in a recessed field with the status icon.">
      <sc-versions>
        @for (v of variants; track v.variant) {
          <sc-version [name]="v.variant" [label]="v.label">
            <div class="stack">
              @for (s of statuses; track s.status) {
                <ruby-alert [variant]="v.variant" [status]="s.status" [heading]="s.heading">
                  {{ s.text }}
                  @if (v.variant === 'compact' && s.status === 'warning') {
                    <button rubyButton size="sm" variant="ghost" rubyAlertAction>Review</button>
                  }
                </ruby-alert>
              }
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Live">
        <div class="controls">
          <ruby-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'block')" aria-label="Variant">
            <button rubyToggle="block">block</button>
            <button rubyToggle="compact">compact</button>
          </ruby-segmented>
          <ruby-segmented [value]="status()" (valueChange)="status.set($event ?? 'warning')" aria-label="Status">
            @for (s of statuses; track s.status) {
              <button [rubyToggle]="s.status">{{ s.status }}</button>
            }
          </ruby-segmented>
          <ruby-switch [(checked)]="showHeading">Heading</ruby-switch>
          <ruby-switch [(checked)]="showAction">Action</ruby-switch>
        </div>
        <div class="live-box">
          <ruby-alert [variant]="variant()" [status]="status()" [heading]="showHeading() ? 'Unsaved changes' : undefined">
            Leaving now discards edits made since the last publish.
            @if (showAction()) {
              <button rubyButton size="sm" variant="ghost" rubyAlertAction>Review</button>
            }
          </ruby-alert>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .stack { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; width: 100%; }
    .stack ruby-alert:not([data-variant='compact']) { width: 100%; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; }
    .live-box { width: 100%; max-width: 560px; }
  `,
})
export class FbAlertPage {
  protected readonly variant = signal<RubyAlertVariant>('block');
  protected readonly status = signal<RubyStatus>('warning');
  protected readonly showHeading = signal(true);
  protected readonly showAction = signal(true);

  protected readonly variants: { variant: RubyAlertVariant; label: string }[] = [
    { variant: 'block', label: 'Raised icon, default' },
    { variant: 'compact', label: 'One line' },
  ];
  protected readonly statuses: { status: RubyStatus; heading: string; text: string }[] = [
    { status: 'info', heading: 'Read only', text: 'Ask an owner for edit access.' },
    { status: 'warning', heading: 'Unsaved changes', text: 'Leaving now discards them.' },
    { status: 'danger', heading: 'Key revoked', text: 'Requests with it now fail.' },
    { status: 'success', heading: 'Connected', text: 'GitHub syncs every push.' },
    { status: 'neutral', heading: 'Archived', text: 'No new events are recorded.' },
  ];
}
