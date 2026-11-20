import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RU_COMMAND_MENU, RuButton, RuHotkeys, RuKbd, RuMotion, RuTheme, RuToaster, injectHotkey, ruSearch } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { demoCommands } from './demo-commands';

@Component({
  selector: 'sc-pat-command-menu-page',
  imports: [SC_KIT, RU_COMMAND_MENU, RuButton, RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Command menu" lede="Search actions and pages. ⌘K on an item lists its actions.">
      <sc-section title="Palette">
        <button ruButton [icon]="search" [ruCommandTrigger]="menu">Search<ru-kbd keys="mod+k" /></button>
        <ru-command-menu #menu [commands]="commands" shortcut="mod+k" storageKey="sc-cmd" />
      </sc-section>

      <sc-section title="Hotkeys in reach">
        <div class="keys">
          <span class="scope">{{ hotkeys.scope() }}</span>
          @for (b of hotkeys.active(); track b.shortcut + b.scope) {
            <div class="key"><ru-kbd [keys]="b.shortcut" />{{ b.label }}</div>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .keys { display: flex; flex-direction: column; gap: 8px; width: min(420px, 100%); }
    .scope { color: var(--fg-3); font: 600 11px var(--font); }
    .key { display: flex; align-items: center; gap: 12px; color: var(--fg-2); font-size: 13px; }
    .key ru-kbd { min-width: 64px; }
  `,
})
export class PatCommandMenuPage {
  protected readonly search = ruSearch;
  protected readonly hotkeys = inject(RuHotkeys);
  private readonly toaster = inject(RuToaster);
  protected readonly commands = demoCommands(inject(RuTheme), inject(RuMotion), (text) => this.toaster.show(text));

  constructor() {
    // The same shortcut the menu shows works on the page too.
    injectHotkey('mod+shift+o', () => this.toaster.show('New issue'), { label: 'New issue' });
  }
}
