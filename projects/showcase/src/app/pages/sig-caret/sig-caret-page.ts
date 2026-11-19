import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuSmoothCaret, ruAtSign, ruLock, ruSearch } from '@ruby/ui';
import { SIG_IMPORTS, SIG_STYLES } from '../sig-shared/sig';

@Component({
  selector: 'sc-sig-caret-page',
  imports: [SIG_IMPORTS, RuSmoothCaret],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Smooth caret" lede="The caret glides instead of jumping.">
      <sc-versions>
        <sc-version name="A" label="Glide">
          <label class="sig-field" ruShape ruLayer="-1">
            <ru-icon [icon]="ruSearch" />
            <input id="caret-a" ruSmoothCaret="glide" value="smooth caret" aria-label="Glide" />
          </label>
        </sc-version>
        <sc-version name="B" label="Smear">
          <label class="sig-field" ruShape ruLayer="-1">
            <ru-icon [icon]="ruAtSign" />
            <input id="caret-b" ruSmoothCaret="smear" value="smooth caret" aria-label="Smear" />
          </label>
        </sc-version>
        <sc-version name="C" label="Caret to selection">
          <label class="sig-field" ruShape ruLayer="-1">
            <ru-icon [icon]="ruSearch" />
            <input id="caret-c" ruSmoothCaret="select" value="smooth caret" aria-label="Caret to selection" />
          </label>
        </sc-version>
      </sc-versions>

      <sc-section title="Long value and password">
        <label class="sig-field" ruShape ruLayer="-1">
          <ru-icon [icon]="ruSearch" />
          <input ruSmoothCaret value="a value much longer than the field so it scrolls sideways" aria-label="Long value" />
        </label>
        <label class="sig-field" ruShape ruLayer="-1">
          <ru-icon [icon]="ruLock" />
          <input ruSmoothCaret="smear" type="password" value="hunter22" aria-label="Password" />
        </label>
      </sc-section>
    </sc-page>
  `,
  styles: [SIG_STYLES],
})
export class SigCaretPage {
  protected readonly ruSearch = ruSearch;
  protected readonly ruAtSign = ruAtSign;
  protected readonly ruLock = ruLock;
}
