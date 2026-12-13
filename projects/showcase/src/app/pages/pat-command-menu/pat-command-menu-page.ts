import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RubyMotion, RubyTheme } from '@reazndev/ruby-ui';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyToaster } from '@reazndev/ruby-ui/feedback';
import { RubyKbd } from '@reazndev/ruby-ui/fields';
import { rubySearch } from '@reazndev/ruby-ui/icons';
import { RubyCommandMenuImports, RubyHotkeys, injectHotkey } from '@reazndev/ruby-ui/patterns';
import { SC_KIT } from '../../kit/kit';
import { demoCommands } from './demo-commands';

@Component({
  selector: 'sc-pat-command-menu-page',
  imports: [SC_KIT, RubyCommandMenuImports, RubyButton, RubyKbd, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Command menu" lede="Search actions and pages. ⌘K on an item lists its actions.">
      <sc-section title="Palette">
        <div class="controls">
          <ruby-segmented [(value)]="recents" aria-label="Recent picks">
            <button [rubyToggle]="0">No recents</button>
            <button [rubyToggle]="4">4 recents</button>
          </ruby-segmented>
        </div>
        <button rubyButton [icon]="search" [rubyCommandTrigger]="menu">Search<ruby-kbd keys="mod+k" /></button>
        <ruby-command-menu #menu [commands]="commands" shortcut="mod+k" storageKey="sc-cmd" [recents]="recents()" />
      </sc-section>

      <sc-section title="Hotkeys in reach">
        <div class="keys">
          <span class="scope">{{ hotkeys.scope() }}</span>
          @for (b of hotkeys.active(); track b.shortcut + b.scope) {
            <div class="key"><ruby-kbd [keys]="b.shortcut" />{{ b.label }}</div>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .keys { display: flex; flex-direction: column; gap: 8px; width: min(420px, 100%); }
    .scope { color: var(--fg-3); font: 600 11px var(--font); }
    .key { display: flex; align-items: center; gap: 12px; color: var(--fg-2); font-size: 13px; }
    .key ruby-kbd { min-width: 64px; }
  `,
})
export class PatCommandMenuPage {
  protected readonly search = rubySearch;
  protected readonly hotkeys = inject(RubyHotkeys);
  protected readonly recents = signal(4);
  private readonly toaster = inject(RubyToaster);
  protected readonly commands = demoCommands(inject(RubyTheme), inject(RubyMotion), (text) => this.toaster.show(text));

  constructor() {
    // The same shortcut the menu shows works on the page too.
    injectHotkey('mod+shift+o', () => this.toaster.show('New issue'), { label: 'New issue' });
  }
}
