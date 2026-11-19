import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuKbd } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-field-kbd-page',
  imports: [SC_KIT, RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Kbd" lede="⌘ on Apple, Ctrl elsewhere. Keys go down while you hold them.">
      <sc-versions>
        @for (v of versions; track v.variant) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="rows">
              @for (platform of platforms; track platform) {
                <div class="keys">
                  @for (k of shortcuts; track k) {
                    <ru-kbd [keys]="k" [variant]="v.variant" [platform]="platform" />
                  }
                </div>
              }
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .rows { display: grid; gap: 20px; }
    .keys { display: flex; flex-wrap: wrap; gap: 14px 18px; justify-content: center; }
  `,
})
export class FieldKbdPage {
  protected readonly versions = [
    { name: 'A', label: 'Split chips', variant: 'split' },
    { name: 'B', label: 'Joined chip', variant: 'joined' },
    { name: 'C', label: 'Raised keycaps', variant: 'cap' },
  ] as const;
  protected readonly platforms = ['auto', 'apple'] as const;
  protected readonly shortcuts = ['mod+k', 'shift+enter', 'mod+shift+p', 'esc', 'alt+up'];
}
