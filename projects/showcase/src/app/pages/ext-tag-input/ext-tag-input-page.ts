import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuTagInput } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const KNOWN = ['angular', 'design', 'motion', 'tokens', 'a11y', 'icons', 'shape', 'docs', 'release', 'bug', 'perf'];

@Component({
  selector: 'sc-ext-tag-input-page',
  imports: [SC_KIT, RuTagInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tag input" lede="Type, then Enter or comma. Paste a list to split it.">
      <sc-section title="With suggestions">
        <ru-tag-input [(value)]="tags" [suggestions]="known" aria-label="Tags" />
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
})
export class ExtTagInputPage {
  protected readonly known = KNOWN;
  protected readonly tags = signal(['design', 'motion']);
  protected readonly many = signal(['ada@ruby.dev', 'grace@ruby.dev', 'linus@ruby.dev', 'margaret@ruby.dev']);
  protected readonly empty = signal<string[]>([]);
}
