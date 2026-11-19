import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  RU_COMMAND_MENU,
  RuButton,
  RuHotkeys,
  RuIcon,
  RuInteractive,
  RuKbd,
  RuLayer,
  RuMotion,
  RuShape,
  RuTheme,
  RuToaster,
  injectHotkey,
  ruCommand,
  ruSearch,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { demoCommands } from './demo-commands';

@Component({
  selector: 'sc-pat-command-menu-page',
  imports: [SC_KIT, RU_COMMAND_MENU, RuButton, RuKbd, RuIcon, RuShape, RuLayer, RuInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Command menu" lede="Search actions and pages. ⌘K on an item lists its actions.">
      <sc-versions>
        <sc-version name="A" label="Centered palette">
          <button ruButton [icon]="search" [ruCommandTrigger]="a">Search<ru-kbd keys="mod+k" /></button>
          <ru-command-menu #a [commands]="commands" shortcut="mod+k" storageKey="sc-cmd-a" />
        </sc-version>
        <sc-version name="B" label="Action panel">
          <button ruButton [icon]="launch" [ruCommandTrigger]="b">Launcher<ru-kbd keys="mod+j" /></button>
          <ru-command-menu #b [commands]="commands" variant="raycast" shortcut="mod+j" placeholder="Search for apps and commands" storageKey="sc-cmd-b" />
        </sc-version>
        <sc-version name="C" label="Grows from trigger">
          <button class="spot" ruShape ruLayer="-1" ruInteractive [ruCommandTrigger]="c">
            <ru-icon [icon]="search" />
            <span>Search</span>
            <ru-kbd keys="/" />
          </button>
          <ru-command-menu #c [commands]="commands" variant="spotlight" shortcut="/" storageKey="sc-cmd-c" />
        </sc-version>
      </sc-versions>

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
    .spot {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      width: 220px;
      max-width: 100%;
      height: calc(36px * var(--density));
      padding: 0 8px 0 12px;
      border: 0;
      border-radius: 999px;
      background: none;
      color: var(--fg-3);
      font: 400 14px var(--font);
      cursor: text;
      ru-icon { font-size: 16px; }
      span { flex: 1; text-align: left; }
      &:focus-visible { outline: none; --s-focus: 1; }
    }
    .keys { display: flex; flex-direction: column; gap: 8px; width: min(420px, 100%); }
    .scope { color: var(--fg-3); font: 600 11px var(--font); }
    .key { display: flex; align-items: center; gap: 12px; color: var(--fg-2); font-size: 13px; }
    .key ru-kbd { min-width: 64px; }
  `,
})
export class PatCommandMenuPage {
  protected readonly search = ruSearch;
  protected readonly launch = ruCommand;
  protected readonly hotkeys = inject(RuHotkeys);
  private readonly toaster = inject(RuToaster);
  protected readonly commands = demoCommands(inject(RuTheme), inject(RuMotion), (text) => this.toaster.show(text));

  constructor() {
    // The same shortcut the menu shows works on the page too.
    injectHotkey('mod+shift+o', () => this.toaster.show('New issue'), { label: 'New issue' });
  }
}
