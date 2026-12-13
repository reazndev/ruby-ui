import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyField, RubyInput, RubyKbd } from '@reazndev/ruby-ui/fields';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-field-kbd-page',
  imports: [SC_KIT, RubyKbd, RubyField, RubyInput, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Kbd" lede="⌘ on Apple, Ctrl elsewhere. Keys go down while you hold them.">
      <sc-section title="Playground">
        <div class="controls">
          <ruby-field class="keys-field">
            <input rubyInput aria-label="Shortcut" [value]="keys()" (input)="keys.set($any($event.target).value)" />
          </ruby-field>
          <ruby-segmented [(value)]="platform" aria-label="Platform">
            <button rubyToggle="auto">This device</button>
            <button rubyToggle="apple">Apple</button>
            <button rubyToggle="other">Other</button>
          </ruby-segmented>
        </div>
        @if (keys().trim()) {
          <ruby-kbd [keys]="keys()" [platform]="platform()" />
        }
      </sc-section>

      @for (p of platforms; track p.platform) {
        <sc-section [title]="p.title">
          <div class="keys">
            @for (k of shortcuts; track k) {
              <ruby-kbd [keys]="k" [platform]="p.platform" />
            }
          </div>
        </sc-section>
      }

      <sc-section title="Inline in text">
        <p class="prose">Press <ruby-kbd keys="mod+k" /> to search, or <ruby-kbd keys="shift+enter" /> for a new line without sending.</p>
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
