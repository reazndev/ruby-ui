import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuKbd, RuSearch, RuSearchClear, ruSearch } from '@ruby/ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-search-page',
  imports: [FIELD_IMPORTS, RuSearch, RuSearchClear, RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Search field" lede="Escape clears. The clear button takes the shortcut's place.">
      <sc-versions>
        <sc-version name="A" label="Well with ⌘K">
          <div class="col">
            <ru-field ruSearch="mod+k">
              <ru-icon [icon]="ruSearch" />
              <input ruInput type="search" placeholder="Find a component" aria-label="Find a component" />
              <button ruSearchClear></button>
              <ru-kbd keys="mod+k" />
            </ru-field>
          </div>
        </sc-version>
        <sc-version name="B" label="Expanding button">
          <div class="col">
            <ru-field ruSearch="mod+shift+f" ruSearchCollapse variant="raised">
              <ru-icon [icon]="ruSearch" />
              <input ruInput type="search" placeholder="Search issues" aria-label="Search issues" />
              <button ruSearchClear></button>
              <ru-kbd keys="mod+shift+f" variant="joined" />
            </ru-field>
          </div>
        </sc-version>
        <sc-version name="C" label="Launcher sinks">
          <div class="col">
            <ru-field ruSearch="mod+/" variant="raised">
              <ru-icon [icon]="ruSearch" />
              <input ruInput type="search" placeholder="Search or jump to" aria-label="Search or jump to" />
              <button ruSearchClear></button>
              <ru-kbd keys="mod+/" variant="cap" />
            </ru-field>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="States">
        <div class="states">
          <div class="state">
            <span class="cap">Filled</span>
            <ru-field ruSearch>
              <ru-icon [icon]="ruSearch" />
              <input ruInput type="search" value="segmented" aria-label="Search" />
              <button ruSearchClear></button>
              <ru-kbd keys="mod+k" />
            </ru-field>
          </div>
          <div class="state">
            <span class="cap">No shortcut</span>
            <ru-field ruSearch>
              <ru-icon [icon]="ruSearch" />
              <input ruInput type="search" value="tabs" aria-label="Search" />
              <button ruSearchClear></button>
            </ru-field>
          </div>
          <div class="state">
            <span class="cap">Disabled</span>
            <ru-field ruSearch>
              <ru-icon [icon]="ruSearch" />
              <input ruInput type="search" placeholder="Search" aria-label="Search" disabled />
              <ru-kbd keys="mod+k" />
            </ru-field>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [FIELD_STYLES],
})
export class FieldSearchPage {
  protected readonly ruSearch = ruSearch;
}
