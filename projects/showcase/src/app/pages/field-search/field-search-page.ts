import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuKbd, RuSearch, RuSearchClear, RuSwitch, ruSearch } from '@reazndev/ruby-ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-search-page',
  imports: [FIELD_IMPORTS, RuSearch, RuSearchClear, RuKbd, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Search field" lede="Escape clears. The clear button takes the shortcut's place.">
      <sc-section title="Playground">
        <div class="controls">
          <ru-switch [(checked)]="shortcut">Shortcut</ru-switch>
          <ru-switch [(checked)]="disabled">Disabled</ru-switch>
        </div>
        <div class="col">
          <ru-field [ruSearch]="shortcut() ? 'mod+k' : ''">
            <ru-icon [icon]="ruSearch" />
            <input ruInput type="search" placeholder="Find a component" aria-label="Find a component" [disabled]="disabled()" />
            <button ruSearchClear></button>
            @if (shortcut()) {
              <ru-kbd keys="mod+k" />
            }
          </ru-field>
        </div>
      </sc-section>

      <sc-section title="States">
        <div class="states">
          <div class="state">
            <span class="cap">Empty</span>
            <ru-field ruSearch>
              <ru-icon [icon]="ruSearch" />
              <input ruInput type="search" placeholder="Search" aria-label="Search" />
              <button ruSearchClear></button>
              <ru-kbd keys="mod+k" />
            </ru-field>
          </div>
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
  styles: [FIELD_STYLES, `.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }`],
})
export class FieldSearchPage {
  protected readonly shortcut = signal(true);
  protected readonly disabled = signal(false);
  protected readonly ruSearch = ruSearch;
}
