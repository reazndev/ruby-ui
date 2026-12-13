import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyStatus, RubyStatusDot } from '@reazndev/ruby-ui/feedback';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-status-dot-page',
  imports: [SC_KIT, RubyStatusDot, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Status dot" lede="A dot in a tinted ring. Work in progress runs an arc around it.">
      <sc-section title="Live">
        <div class="controls">
          <ruby-segmented [value]="status()" (valueChange)="status.set($event ?? 'success')" aria-label="Status">
            @for (s of states; track s.status) {
              <button [rubyToggle]="s.status">{{ s.status }}</button>
            }
          </ruby-segmented>
          <ruby-switch [(checked)]="pulse">Pulse</ruby-switch>
        </div>
        <div class="live-row">
          <ruby-status-dot [status]="status()" [pulse]="pulse()" />
          <span>{{ status() }}{{ pulse() ? ', running' : '' }}</span>
        </div>
      </sc-section>

      <sc-section title="States">
        <ul>
          @for (s of states; track s.text) {
            <li><ruby-status-dot [status]="s.status" [pulse]="!!s.pulse" />{{ s.text }}</li>
          }
        </ul>
      </sc-section>

      <sc-section title="Standalone, with a label">
        <ruby-status-dot status="success" label="Online" />
        <ruby-status-dot status="warning" pulse label="Building" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; }
    .live-row { display: inline-flex; align-items: center; gap: 10px; font-size: 14px; color: var(--fg); }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; font-size: 14px; color: var(--fg-2); }
    li { display: flex; align-items: center; gap: 10px; }
  `,
})
export class FbStatusDotPage {
  protected readonly status = signal<RubyStatus>('warning');
  protected readonly pulse = signal(true);
  protected readonly states: { status: RubyStatus; text: string; pulse?: boolean }[] = [
    { status: 'success', text: 'Ready' },
    { status: 'warning', text: 'Building', pulse: true },
    { status: 'info', text: 'Deploying', pulse: true },
    { status: 'danger', text: 'Failed' },
    { status: 'neutral', text: 'Queued' },
  ];
}
