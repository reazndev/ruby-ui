import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RU_MENU,
  RuIcon,
  RuKbd,
  RuMenubar,
  RuMenubarItem,
  ruChevronRight,
  ruClipboard,
  ruFile,
  ruRedo2,
  ruSave,
  ruScissors,
  ruUndo2,
  ruZoomIn,
  ruZoomOut,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-ovl-menubar-page',
  imports: [SC_KIT, RU_MENU, RuMenubar, RuMenubarItem, RuIcon, RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Menubar"
      lede="File, Edit, View. Once a menu is open, pointing at another entry or pressing ← → switches menus; one highlight springs between the entries and rises on the open one."
    >
      <sc-section title="In a well (default)">
        <ru-menubar aria-label="Editor">
          <button [ruMenubarItem]="file">File</button>
          <button [ruMenubarItem]="edit">Edit</button>
          <button [ruMenubarItem]="view">View</button>
          <button [ruMenubarItem]="help" disabled>Help</button>
        </ru-menubar>
      </sc-section>

      <sc-section title='Bare, for a title bar (surface="none")'>
        <div class="titlebar">
          <span class="app">Ruby Notes</span>
          <ru-menubar surface="none" aria-label="Notes">
            <button [ruMenubarItem]="file">File</button>
          <button [ruMenubarItem]="edit">Edit</button>
          <button [ruMenubarItem]="view">View</button>
          <button [ruMenubarItem]="help" disabled>Help</button>
          </ru-menubar>
        </div>
      </sc-section>

      <sc-section title="State">
        <p class="m">Word wrap is {{ wrap() ? 'on' : 'off' }}, zoom {{ zoom() }}%, theme {{ theme() }}.</p>
      </sc-section>
    </sc-page>


    <ng-template #file>
      <ru-menu>
        <button ruMenuItem><ru-icon [icon]="icons.file" />New note<ru-kbd keys="mod+n" /></button>
        <button ruMenuItem [ruSubmenuTrigger]="recent"><ru-icon [icon]="icons.file" />Open recent<ru-icon [icon]="icons.chevron" /></button>
        <hr />
        <button ruMenuItem><ru-icon [icon]="icons.save" />Save<ru-kbd keys="mod+s" /></button>
        <button ruMenuItem>Save as…<ru-kbd keys="mod+shift+s" /></button>
      </ru-menu>
    </ng-template>
    <ng-template #recent>
      <ru-menu>
        <button ruMenuItem>Launch plan.md</button>
        <button ruMenuItem>Design review notes</button>
        <button ruMenuItem>Groceries</button>
      </ru-menu>
    </ng-template>
    <ng-template #edit>
      <ru-menu>
        <button ruMenuItem><ru-icon [icon]="icons.undo" />Undo<ru-kbd keys="mod+z" /></button>
        <button ruMenuItem><ru-icon [icon]="icons.redo" />Redo<ru-kbd keys="mod+shift+z" /></button>
        <hr />
        <button ruMenuItem><ru-icon [icon]="icons.cut" />Cut<ru-kbd keys="mod+x" /></button>
        <button ruMenuItem><ru-icon [icon]="icons.paste" />Paste<ru-kbd keys="mod+v" /></button>
        <button ruMenuItem disabled>Paste as plain text</button>
      </ru-menu>
    </ng-template>
    <ng-template #view>
      <ru-menu>
        <button ruMenuItemCheckbox [(checked)]="wrap">Word wrap</button>
        <hr />
        <button ruMenuItem [closeOnSelect]="false" (click)="zoom.set(zoom() + 10)"><ru-icon [icon]="icons.zoomIn" />Zoom in<ru-kbd keys="mod+=" /></button>
        <button ruMenuItem [closeOnSelect]="false" (click)="zoom.set(zoom() - 10)"><ru-icon [icon]="icons.zoomOut" />Zoom out<ru-kbd keys="mod+-" /></button>
        <hr />
        <div ruMenuLabel>Theme</div>
        <div ruMenuItemRadioGroup [(value)]="theme">
          <button ruMenuItemRadio value="system">System</button>
          <button ruMenuItemRadio value="light">Light</button>
          <button ruMenuItemRadio value="dark">Dark</button>
        </div>
      </ru-menu>
    </ng-template>
    <ng-template #help>
      <ru-menu><button ruMenuItem>Docs</button></ru-menu>
    </ng-template>
  `,
  styles: `
    .titlebar { display: flex; align-items: center; gap: 14px; width: 100%; max-width: 560px; padding: 6px 10px; border-radius: 14px; background: var(--l-n1-bg); box-shadow: var(--l-n1); }
    .app { color: var(--fg); font: 600 13px var(--font); }
    .m { margin: 0; font-size: 13px; color: var(--fg-2); }
  `,
})
export class OvlMenubarPage {
  protected readonly wrap = signal(true);
  protected readonly zoom = signal(100);
  protected readonly theme = signal('system');
  protected readonly icons = {
    file: ruFile,
    save: ruSave,
    undo: ruUndo2,
    redo: ruRedo2,
    cut: ruScissors,
    paste: ruClipboard,
    zoomIn: ruZoomIn,
    zoomOut: ruZoomOut,
    chevron: ruChevronRight,
  };
}
