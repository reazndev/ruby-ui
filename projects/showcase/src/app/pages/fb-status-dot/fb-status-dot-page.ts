import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { type RubyStatus, RubyStatusDot } from '@reazndev/ruby-ui/feedback';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-fb-status-dot-page',
  imports: [SC_KIT, RubyStatusDot, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Status dot"
      lede="A dot in a tinted ring. Work in progress runs an arc around it."
    >
      <sc-section title="States">
        <ul>
          @for (s of states; track s.text) {
            <li
              ><ruby-status-dot
                [status]="s.status"
                [pulse]="!!s.pulse"
              />{{ s.text }}</li
            >
          }
        </ul>
      </sc-section>

      <sc-section title="Standalone, with a label">
        <ng-container *rubyLazy>
          <ruby-status-dot
            status="success"
            label="Online"
          />
          <ruby-status-dot
            status="warning"
            pulse
            label="Building"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ status: status(), pulse: pulse() }"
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
              (valueChange)="status.set($event ?? 'success')"
              aria-label="Status"
          /></label>
          <ruby-switch [(checked)]="pulse">Pulse</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-status-dot
            [status]="status()"
            [pulse]="pulse()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .ctrl {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--fg-2);
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 12px;
      font-size: 14px;
      color: var(--fg-2);
    }
    li {
      display: flex;
      align-items: center;
      gap: 10px;
    }
  `,
})
export class FbStatusDotPage {
  protected readonly status = signal<RubyStatus>('success');
  protected readonly pulse = signal(false);
  protected readonly statusOptions = pickOptions([
    'success',
    'warning',
    'info',
    'danger',
    'neutral',
  ] as const);
  protected readonly states: Array<{ status: RubyStatus; text: string; pulse?: boolean }> = [
    { status: 'success', text: 'Ready' },
    { status: 'warning', text: 'Building', pulse: true },
    { status: 'info', text: 'Deploying', pulse: true },
    { status: 'danger', text: 'Failed' },
    { status: 'neutral', text: 'Queued' },
  ];
}
