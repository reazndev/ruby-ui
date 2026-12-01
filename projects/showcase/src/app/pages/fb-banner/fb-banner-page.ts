import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuBanner, RuButton, RuSegmented, RuStatus, RuSwitch, RuToggle, ruRotateCw } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-banner-page',
  imports: [SC_KIT, RuBanner, RuButton, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Banner" lede="A raised card across a page or panel. Dismiss collapses its height.">
      <sc-section title="Dismiss">
        <div class="controls">
          <ru-segmented [value]="status()" (valueChange)="status.set($event ?? 'warning')" aria-label="Banner status">
            @for (s of statuses; track $index) {
              <button [ruToggle]="s.status">{{ s.status }}</button>
            }
          </ru-segmented>
          <ru-switch [(checked)]="dismissible">Dismissible</ru-switch>
          <button ruButton size="sm" variant="ghost" [icon]="reset" (click)="open.set(true)">Reset</button>
        </div>
        <div class="panel">
          <ru-banner [status]="status()" [dismissible]="dismissible()" [(open)]="open">
            Billing fails in 3 days.
            <button ruButton size="sm" ruBannerAction>Update</button>
          </ru-banner>
          <div class="lines"><i></i><i></i><i></i></div>
        </div>
      </sc-section>

      <sc-section title="Statuses">
        <div class="stack">
          @for (s of statuses; track $index) {
            <ru-banner [status]="s.status" dismissible>{{ s.text }}</ru-banner>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; }
    .panel { width: 100%; display: flex; flex-direction: column; gap: 14px; }
    .lines { display: grid; gap: 8px; padding: 0 16px; }
    .lines i { height: 8px; border-radius: 4px; background: var(--hover-fill); }
    .lines i:nth-child(2) { width: 80%; }
    .lines i:nth-child(3) { width: 55%; }
    .stack { display: flex; flex-direction: column; gap: 12px; width: 100%; }
  `,
})
export class FbBannerPage {
  protected readonly reset = ruRotateCw;
  protected readonly open = signal(true);
  protected readonly status = signal<RuStatus>('warning');
  protected readonly dismissible = signal(true);
  protected readonly statuses: { status: RuStatus; text: string }[] = [
    { status: 'info', text: 'Maintenance on Sunday, 02:00 to 03:00 UTC.' },
    { status: 'success', text: 'Your domain is verified.' },
    { status: 'warning', text: 'You have used 90% of your build minutes.' },
    { status: 'danger', text: 'Payments are failing. Check your card.' },
    { status: 'neutral', text: 'New: run previews on every branch.' },
    {
      status: 'info',
      text: 'Scheduled maintenance: the dashboard and the API are read only on Sunday from 02:00 to 03:00 UTC while the database moves to a new region. Deploys queued in that window start right after.',
    },
  ];
}
