import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCopyButton } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-copy-button-page',
  imports: [SC_KIT, RuCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Copy button" lede="Copies, then morphs to a check. The look follows the content: an icon alone stays a ghost, with text the label swaps too.">
      <sc-versions>
        <sc-version name="A" label="Icon only: icon morph">
          <div class="snippet"><code>npm i &#64;ruby/ui</code><button ruCopyButton value="npm i @ruby/ui" aria-label="Copy command"></button></div>
        </sc-version>
        <sc-version name="B" label="With text: label swap">
          <button ruCopyButton value="https://ruby.dev/r/8f2a">Copy link</button>
        </sc-version>
      </sc-versions>
      <sc-section title="Sizes">
        <button ruCopyButton size="sm" value="sm" aria-label="Copy"></button>
        <button ruCopyButton value="md" aria-label="Copy"></button>
        <button ruCopyButton size="lg" value="lg" aria-label="Copy"></button>
        <button ruCopyButton size="sm" value="sm">Copy</button>
        <button ruCopyButton size="lg" value="lg">Copy</button>
      </sc-section>
      <sc-section title="Raised icon and disabled">
        <button ruCopyButton variant="secondary" value="raised" aria-label="Copy"></button>
        <button ruCopyButton value="off" aria-label="Copy" disabled></button>
        <button ruCopyButton value="off" disabled>Copy link</button>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .snippet { display: flex; align-items: center; gap: 12px; max-width: 100%; padding: 4px 4px 4px 16px; border-radius: 14px; background: var(--n1-top); box-shadow: inset 0 0 0 1px var(--n1-ring); }
    code { font: 500 13px ui-monospace, monospace; color: var(--fg-2); white-space: nowrap; }
  `,
})
export class ActCopyButtonPage {}
