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
      <sc-versions>
        <sc-version name="A" label="Chips inside">
          <ru-tag-input [(value)]="a" [suggestions]="known" aria-label="Tags" />
        </sc-version>
        <sc-version name="B" label="Label tray">
          <ru-tag-input look="tray" [(value)]="b" [suggestions]="known" placeholder="Add label" aria-label="Labels" />
        </sc-version>
        <sc-version name="C" label="One line">
          <ru-tag-input look="line" [(value)]="c" placeholder="Add email" aria-label="Recipients" />
        </sc-version>
      </sc-versions>
      <sc-section title="Empty">
        <ru-tag-input [(value)]="empty" aria-label="Tags" />
      </sc-section>
    </sc-page>
  `,
})
export class ExtTagInputPage {
  protected readonly known = KNOWN;
  protected readonly a = signal(['design', 'motion']);
  protected readonly b = signal(['release', 'perf', 'a11y']);
  protected readonly c = signal(['ada@ruby.dev', 'grace@ruby.dev', 'linus@ruby.dev']);
  protected readonly empty = signal<string[]>([]);
}
