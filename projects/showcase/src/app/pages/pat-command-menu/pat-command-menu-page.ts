import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RubyMotion, RubyTheme } from '@reazndev/ruby-ui';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyToaster } from '@reazndev/ruby-ui/feedback';
import { RubyKbd } from '@reazndev/ruby-ui/fields';
import { rubySearch } from '@reazndev/ruby-ui/icons';
import { injectHotkey, RubyCommandMenuImports, RubyHotkeys } from '@reazndev/ruby-ui/patterns';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';

import { demoCommands } from './demo-commands';

@Component({
  selector: 'sc-pat-command-menu-page',
  imports: [SC_KIT, RubyCommandMenuImports, RubyButton, RubyKbd, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Command menu"
      lede="Search actions and pages. ⌘K on an item lists its actions."
    >
      <sc-section title="Palette">
        <button
          rubyButton
          [icon]="search"
          [rubyCommandTrigger]="menu"
          >Search<ruby-kbd keys="mod+k"
        /></button>
        <ruby-command-menu
          #menu
          [commands]="commands"
          shortcut="mod+k"
          storageKey="sc-cmd"
        />
      </sc-section>

      <sc-section title="No recents">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="ghost"
            [icon]="search"
            [rubyCommandTrigger]="plain"
            >Search</button
          >
          <ruby-command-menu
            #plain
            [commands]="commands"
            [recents]="0"
            storageKey="sc-cmd-plain"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Hotkeys in reach">
        <ng-container *rubyLazy>
          <div class="keys">
            <span class="scope">{{ hotkeys.scope() }}</span>
            @for (b of hotkeys.active(); track b.shortcut + b.scope) {
              <div class="key"><ruby-kbd [keys]="b.shortcut" />{{ b.label }}</div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          recents: recents(),
          placeholder: placeholder(),
          filter: filter(),
          loading: loading(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Recents
            <ruby-select
              [options]="recentsOptions"
              [value]="recents()"
              (valueChange)="recents.set($event ?? 4)"
              aria-label="Recents"
          /></label>
          <label class="ctrl"
            >Placeholder
            <ruby-select
              [options]="placeholderOptions"
              [value]="placeholder()"
              (valueChange)="placeholder.set($event ?? 'Search')"
              aria-label="Placeholder"
          /></label>
          <ruby-switch [(checked)]="filter">Filter</ruby-switch>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <button
            rubyButton
            [icon]="search"
            [rubyCommandTrigger]="playMenu"
            >Search</button
          >
          <ruby-command-menu
            #playMenu
            [commands]="commands"
            [recents]="recents()"
            [placeholder]="placeholder()"
            [filter]="filter()"
            [loading]="loading()"
            storageKey="sc-cmd-play"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .keys {
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: min(420px, 100%);
    }
    .scope {
      color: var(--fg-3);
      font: 600 11px var(--font);
    }
    .key {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--fg-2);
      font-size: 13px;
    }
    .key ruby-kbd {
      min-width: 64px;
    }
  `,
})
export class PatCommandMenuPage {
  protected readonly search = rubySearch;
  protected readonly hotkeys = inject(RubyHotkeys);
  protected readonly recents = signal(4);
  protected readonly filter = signal(true);
  protected readonly loading = signal(false);
  protected readonly placeholder = signal('Search');
  protected readonly recentsOptions: Array<RubyPickOption<number>> = [0, 4, 8].map((value) => ({
    value,
    label: String(value),
  }));
  protected readonly placeholderOptions: Array<RubyPickOption<string>> = [
    'Search',
    'Find a command',
  ].map((value) => ({ value, label: value }));
  private readonly toaster = inject(RubyToaster);
  protected readonly commands = demoCommands(inject(RubyTheme), inject(RubyMotion), (text) =>
    this.toaster.show(text),
  );

  constructor() {
    // The same shortcut the menu shows works on the page too.
    injectHotkey('mod+shift+o', () => this.toaster.show('New issue'), { label: 'New issue' });
  }
}
