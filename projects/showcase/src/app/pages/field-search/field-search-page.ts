import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyKbd, RubySearch, RubySearchClear } from '@reazndev/ruby-ui/fields';
import { rubySearch } from '@reazndev/ruby-ui/icons';
import { FIELD_IMPORTS, FIELD_STYLES } from '@showcase/pages/field-shared/field';

@Component({
  selector: 'sc-field-search-page',
  imports: [FIELD_IMPORTS, RubySearch, RubySearchClear, RubyKbd, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Search field"
      lede="Escape clears. The clear button takes the shortcut's place."
    >
      <sc-section title="States">
        <div class="states">
          <div class="state">
            <span class="cap">Empty</span>
            <ruby-field rubySearch>
              <ruby-icon [icon]="rubySearch" />
              <input
                rubyInput
                type="search"
                placeholder="Search"
                aria-label="Search"
              />
              <button rubySearchClear></button>
              <ruby-kbd keys="mod+k" />
            </ruby-field>
          </div>
          <div class="state">
            <span class="cap">Filled</span>
            <ruby-field rubySearch>
              <ruby-icon [icon]="rubySearch" />
              <input
                rubyInput
                type="search"
                value="segmented"
                aria-label="Search"
              />
              <button rubySearchClear></button>
              <ruby-kbd keys="mod+k" />
            </ruby-field>
          </div>
          <div class="state">
            <span class="cap">No shortcut</span>
            <ruby-field rubySearch>
              <ruby-icon [icon]="rubySearch" />
              <input
                rubyInput
                type="search"
                value="tabs"
                aria-label="Search"
              />
              <button rubySearchClear></button>
            </ruby-field>
          </div>
        </div>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-field rubySearch>
              <ruby-icon [icon]="rubySearch" />
              <input
                rubyInput
                type="search"
                placeholder="Search"
                aria-label="Search"
                disabled
              />
              <ruby-kbd keys="mod+k" />
            </ruby-field>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ readonly: readonly(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-field rubySearch="mod+k">
              <ruby-icon [icon]="rubySearch" />
              <input
                rubyInput
                type="search"
                placeholder="Find a component"
                aria-label="Find a component"
                [readonly]="readonly()"
                [disabled]="disabled()"
              />
              <button rubySearchClear></button>
              <ruby-kbd keys="mod+k" />
            </ruby-field>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [FIELD_STYLES],
})
export class FieldSearchPage {
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  protected readonly rubySearch = rubySearch;
}
