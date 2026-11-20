import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuKbd } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-field-kbd-page',
  imports: [SC_KIT, RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Kbd" lede="⌘ on Apple, Ctrl elsewhere. Keys go down while you hold them.">
      @for (p of platforms; track p.platform) {
        <sc-section [title]="p.title">
          <div class="keys">
            @for (k of shortcuts; track k) {
              <ru-kbd [keys]="k" [platform]="p.platform" />
            }
          </div>
        </sc-section>
      }
    </sc-page>
  `,
  styles: `.keys { display: flex; flex-wrap: wrap; gap: 14px 18px; }`,
})
export class FieldKbdPage {
  protected readonly platforms = [
    { title: 'This device', platform: 'auto' },
    { title: 'Apple', platform: 'apple' },
  ] as const;
  protected readonly shortcuts = ['mod+k', 'shift+enter', 'mod+shift+p', 'esc', 'alt+up'];
}
