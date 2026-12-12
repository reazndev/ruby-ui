import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuSwitch, RuTagInput } from '@reazndev/ruby-ui';
import { TEAM } from '../demo-people';
import { SC_KIT } from '../../kit/kit';

const KNOWN = ['angular', 'design', 'motion', 'tokens', 'a11y', 'icons', 'shape', 'docs', 'release', 'bug', 'perf'];

@Component({
  selector: 'sc-ext-tag-input-page',
  imports: [SC_KIT, RuTagInput, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tag input" lede="Type, then Enter or comma. Paste a list to split it.">
      <sc-section title="With suggestions">
        <div class="tweak">
          <ru-tag-input [(value)]="tags" [suggestions]="suggest() ? known : []" [disabled]="off()" aria-label="Tags" />
          <div class="controls">
            <ru-switch [(checked)]="suggest">Suggestions</ru-switch>
            <ru-switch [(checked)]="off">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>
      <sc-section title="Many tags">
        <ru-tag-input [(value)]="many" placeholder="Add email" aria-label="Recipients" />
      </sc-section>
      <sc-section title="Empty">
        <ru-tag-input [(value)]="empty" aria-label="Tags" />
      </sc-section>
      <sc-section title="Disabled">
        <ru-tag-input [value]="tags()" disabled aria-label="Tags" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .tweak { display: flex; flex-direction: column; gap: 14px; }
    .controls { display: flex; flex-wrap: wrap; gap: 12px 16px; }
  `,
})
export class ExtTagInputPage {
  protected readonly known = KNOWN;
  protected readonly tags = signal(['design', 'motion']);
  protected readonly suggest = signal(true);
  protected readonly off = signal(false);
  protected readonly many = signal(TEAM.slice(0, 4).map((p) => p.email));
  protected readonly empty = signal<string[]>([]);
}
