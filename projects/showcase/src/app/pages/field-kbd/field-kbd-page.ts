import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyField, RubyInput, RubyKbd } from '@reazndev/ruby-ui/fields';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';

@Component({
  selector: 'sc-field-kbd-page',
  imports: [SC_KIT, RubyKbd, RubyField, RubyInput, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Kbd"
      lede="⌘ on Apple, Ctrl elsewhere. Keys go down while you hold them."
    >
      @for (p of platforms; track p.platform) {
        <sc-section [title]="p.title">
          <div class="keys">
            @for (k of shortcuts; track k) {
              <ruby-kbd
                [keys]="k"
                [platform]="p.platform"
              />
            }
          </div>
        </sc-section>
      }

      <sc-section title="Inline in text">
        <ng-container *rubyLazy>
          <p class="prose"
            >Press <ruby-kbd keys="mod+k" /> to search, or <ruby-kbd keys="shift+enter" /> for a new
            line without sending.</p
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ keys: keys(), platform: platform() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Keys
            <ruby-field class="keys-field">
              <input
                rubyInput
                aria-label="Shortcut"
                [value]="keys()"
                (input)="keys.set($any($event.target).value)"
              />
            </ruby-field>
          </label>
          <label class="ctrl"
            >Platform
            <ruby-select
              [options]="platformOptions"
              [value]="platform()"
              (valueChange)="platform.set($event ?? 'auto')"
              aria-label="Platform"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-kbd
            [keys]="keys()"
            [platform]="platform()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .ctrl {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--fg-2);
    }
    .keys-field {
      width: 150px;
    }
    .keys {
      display: flex;
      flex-wrap: wrap;
      gap: 14px 18px;
    }
    .prose {
      max-width: 48ch;
      margin: 0;
      color: var(--fg-2);
      font-size: 14px;
      line-height: 1.6;
    }
  `,
})
export class FieldKbdPage {
  protected readonly keys = signal('mod+shift+p');
  protected readonly platform = signal<'auto' | 'apple' | 'other'>('auto');
  protected readonly platformOptions: Array<RubyPickOption<'auto' | 'apple' | 'other'>> = [
    { value: 'auto', label: 'This device' },
    { value: 'apple', label: 'Apple' },
    { value: 'other', label: 'Windows and Linux' },
  ];
  protected readonly platforms = [
    { title: 'This device', platform: 'auto' },
    { title: 'Apple', platform: 'apple' },
    { title: 'Windows and Linux', platform: 'other' },
  ] as const;
  protected readonly shortcuts = ['mod+k', 'shift+enter', 'mod+shift+p', 'esc', 'alt+up'];
}
