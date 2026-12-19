import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyBanner, type RubyStatus } from '@reazndev/ruby-ui/feedback';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-fb-banner-page',
  imports: [SC_KIT, RubyBanner, RubyButton, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Banner"
      lede="A card across a page or panel. Dismiss collapses its height."
    >
      <sc-section title="Statuses">
        <div class="stack">
          @for (s of statuses; track $index) {
            <ruby-banner
              [status]="s.status"
              dismissible
              >{{ s.text }}</ruby-banner
            >
          }
        </div>
      </sc-section>

      <sc-section title="Dismiss">
        <ng-container *rubyLazy>
          <div class="panel">
            <ruby-banner
              status="warning"
              dismissible
            >
              Billing fails in 3 days.
              <button
                rubyButton
                size="sm"
                rubyBannerAction
                >Update</button
              >
            </ruby-banner>
            <div class="lines"><i></i><i></i><i></i></div>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Not dismissible">
        <ng-container *rubyLazy>
          <ruby-banner status="info">Maintenance on Sunday, 02:00 to 03:00 UTC.</ruby-banner>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ status: status(), dismissible: dismissible(), open: open() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Status
            <ruby-select
              [options]="statusOptions"
              [value]="status()"
              (valueChange)="status.set($event ?? 'warning')"
              aria-label="Status"
          /></label>
          <ruby-switch [(checked)]="dismissible">Dismissible</ruby-switch>
          <ruby-switch [(checked)]="open">Open</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div class="panel">
            <ruby-banner
              [status]="status()"
              [dismissible]="dismissible()"
              [(open)]="open"
            >
              Billing fails in 3 days.
              <button
                rubyButton
                size="sm"
                rubyBannerAction
                >Update</button
              >
            </ruby-banner>
            <div class="lines"><i></i><i></i><i></i></div>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .panel {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .lines {
      display: grid;
      gap: 8px;
      padding: 0 16px;
    }
    .lines i {
      height: 8px;
      border-radius: 4px;
      background: var(--hover-fill);
    }
    .lines i:nth-child(2) {
      width: 80%;
    }
    .lines i:nth-child(3) {
      width: 55%;
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
      width: 100%;
    }
  `,
})
export class FbBannerPage {
  protected readonly open = signal(true);
  protected readonly status = signal<RubyStatus>('warning');
  protected readonly dismissible = signal(true);
  protected readonly statusOptions = pickOptions<RubyStatus>([
    'info',
    'success',
    'warning',
    'danger',
    'neutral',
  ]);
  protected readonly statuses: Array<{ status: RubyStatus; text: string }> = [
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
