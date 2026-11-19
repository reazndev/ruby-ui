import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuStatus, RuStatusDot, RuStatusDotVariant } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-status-dot-page',
  imports: [SC_KIT, RuStatusDot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Status dot" lede="Online, building, failed. Work in progress moves.">
      <sc-versions>
        @for (v of versions; track v.variant) {
          <sc-version [name]="v.name" [label]="v.label">
            <ul>
              @for (s of states; track s.text) {
                <li><ru-status-dot [variant]="v.variant" [status]="s.status" [pulse]="!!s.pulse" />{{ s.text }}</li>
              }
            </ul>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; font-size: 14px; color: var(--fg-2); }
    li { display: flex; align-items: center; gap: 10px; }
  `,
})
export class FbStatusDotPage {
  protected readonly versions: { name: string; label: string; variant: RuStatusDotVariant }[] = [
    { name: 'A', label: 'Halo bead', variant: 'halo' },
    { name: 'B', label: 'Running ring', variant: 'ring' },
    { name: 'C', label: 'Socket LED', variant: 'led' },
  ];
  protected readonly states: { status: RuStatus; text: string; pulse?: boolean }[] = [
    { status: 'success', text: 'Ready' },
    { status: 'warning', text: 'Building', pulse: true },
    { status: 'info', text: 'Deploying', pulse: true },
    { status: 'danger', text: 'Failed' },
    { status: 'neutral', text: 'Queued' },
  ];
}
