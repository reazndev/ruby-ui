import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuContentSwap, RuCopyButton } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-copy-button-page',
  imports: [SC_KIT, RuCopyButton, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Copy button" lede="Copies, then morphs to a check.">
      <sc-versions>
        <sc-version name="A" label="Icon morph">
          <div class="snippet"><code>npm i &#64;ruby/ui</code><button ruCopyButton value="npm i @ruby/ui" aria-label="Copy command"></button></div>
        </sc-version>
        <sc-version name="B" label="Label swap">
          <button ruCopyButton variant="secondary" value="https://ruby.dev/r/8f2a" #c="ruCopyButton">
            <ru-content-swap [key]="c.copied()" axis="y" [direction]="c.copied() ? 1 : -1">{{ c.copied() ? 'Copied' : 'Copy link' }}</ru-content-swap>
          </button>
        </sc-version>
        <sc-version name="C" label="Success flash">
          <div class="snippet ru-copy-flash"><code>npm i &#64;ruby/ui</code><button ruCopyButton variant="secondary" value="npm i @ruby/ui" aria-label="Copy command"></button></div>
        </sc-version>
      </sc-versions>
      <sc-section title="Sizes">
        <button ruCopyButton size="sm" value="sm" aria-label="Copy"></button>
        <button ruCopyButton value="md" aria-label="Copy"></button>
        <button ruCopyButton size="lg" value="lg" aria-label="Copy"></button>
        <button ruCopyButton variant="secondary" size="sm" value="sm" #s="ruCopyButton">{{ s.copied() ? 'Copied' : 'Copy' }}</button>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .snippet { display: flex; align-items: center; gap: 12px; max-width: 100%; padding: 4px 4px 4px 16px; border-radius: 14px; background: var(--n1-top); box-shadow: inset 0 0 0 1px var(--n1-ring); }
    code { font: 500 13px ui-monospace, monospace; color: var(--fg-2); white-space: nowrap; }
  `,
})
export class ActCopyButtonPage {}
