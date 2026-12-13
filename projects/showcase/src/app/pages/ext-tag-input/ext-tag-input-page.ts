import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyTagInput } from '@reazndev/ruby-ui/extras';
import { TEAM } from '../demo-people';
import { SC_KIT } from '../../kit/kit';

const KNOWN = ['angular', 'design', 'motion', 'tokens', 'a11y', 'icons', 'shape', 'docs', 'release', 'bug', 'perf'];

@Component({
  selector: 'sc-ext-tag-input-page',
  imports: [SC_KIT, RubyTagInput, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tag input" lede="Type, then Enter or comma. Paste a list to split it.">
      <sc-section title="With suggestions">
        <div class="controls">
          <ruby-switch [(checked)]="suggest">Suggestions</ruby-switch>
          <ruby-switch [(checked)]="off">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <ruby-tag-input [(value)]="tags" [suggestions]="suggest() ? known : []" [disabled]="off()" aria-label="Tags" />
        </div>
      </sc-section>
      <sc-section title="Many tags">
        <ruby-tag-input [(value)]="many" placeholder="Add email" aria-label="Recipients" />
      </sc-section>
      <sc-section title="Empty">
        <ruby-tag-input [(value)]="empty" aria-label="Tags" />
      </sc-section>
      <sc-section title="Disabled">
        <ruby-tag-input [value]="tags()" disabled aria-label="Tags" />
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
