import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuField, RuInput, RuKbd, RuSegmented, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-field-kbd-page',
  imports: [SC_KIT, RuKbd, RuField, RuInput, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Kbd" lede="⌘ on Apple, Ctrl elsewhere. Keys go down while you hold them.">
      <sc-section title="Playground">
        <div class="controls">
          <ru-field class="keys-field">
            <input ruInput aria-label="Shortcut" [value]="keys()" (input)="keys.set($any($event.target).value)" />
          </ru-field>
          <ru-segmented [(value)]="platform" aria-label="Platform">
            <button ruToggle="auto">This device</button>
            <button ruToggle="apple">Apple</button>
            <button ruToggle="other">Other</button>
          </ru-segmented>
        </div>
        @if (keys().trim()) {
          <ru-kbd [keys]="keys()" [platform]="platform()" />
        }
      </sc-section>

      @for (p of platforms; track p.platform) {
        <sc-section [title]="p.title">
          <div class="keys">
            @for (k of shortcuts; track k) {
              <ru-kbd [keys]="k" [platform]="p.platform" />
            }
          </div>
        </sc-section>
      }

      <sc-section title="Inline in text">
        <p class="prose">Press <ru-kbd keys="mod+k" /> to search, or <ru-kbd keys="shift+enter" /> for a new line without sending.</p>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }
    .keys-field { width: 180px; }
    .keys { display: flex; flex-wrap: wrap; gap: 14px 18px; }
    .prose { max-width: 48ch; margin: 0; color: var(--fg-2); font-size: 14px; line-height: 1.6; }
  `,
})
export class FieldKbdPage {
  protected readonly keys = signal('mod+shift+p');
  protected readonly platform = signal<'auto' | 'apple' | 'other'>('auto');
  protected readonly platforms = [
    { title: 'This device', platform: 'auto' },
    { title: 'Apple', platform: 'apple' },
  ] as const;
  protected readonly shortcuts = ['mod+k', 'shift+enter', 'mod+shift+p', 'esc', 'alt+up'];
}
