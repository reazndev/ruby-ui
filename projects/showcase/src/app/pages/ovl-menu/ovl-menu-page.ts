import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RU_MENU,
  RuButton,
  RuIcon,
  RuIconButton,
  RuKbd,
  ruArchive,
  ruChevronDown,
  ruChevronRight,
  ruCopy,
  ruFolder,
  ruLink,
  ruMoreHorizontal,
  ruPencil,
  ruStar,
  ruTrash2,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-ovl-menu-page',
  imports: [SC_KIT, RU_MENU, RuButton, RuIconButton, RuIcon, RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Menu" lede="One highlight springs between items; the nearest item is always hovered.">
      <sc-versions>
        <sc-version name="A" label="Sliding pill">
          <button ruButton [iconEnd]="chevronDown" [ruMenuTrigger]="actions" [ruMenuTriggerContext]="'pill'">Actions</button>
        </sc-version>
        <sc-version name="B" label="Rail join">
          <button ruButton [iconEnd]="chevronDown" [ruMenuTrigger]="actions" [ruMenuTriggerContext]="'rail'">Actions</button>
        </sc-version>
        <sc-version name="C" label="Command list">
          <button ruIconButton variant="secondary" [icon]="more" aria-label="More" [ruMenuTrigger]="compact"></button>
        </sc-version>
      </sc-versions>
    </sc-page>

    <ng-template #actions let-variant>
      <ru-menu [variant]="variant()">
        <button ruMenuItem><ru-icon [icon]="pencil" />Rename<ru-kbd keys="r" /></button>
        <button ruMenuItem><ru-icon [icon]="copy" />Duplicate<ru-kbd keys="mod+d" /></button>
        <button ruMenuItem [ruSubmenuTrigger]="moveTo"><ru-icon [icon]="folder" />Move to<ru-icon [icon]="chevronRight" /></button>
        <hr />
        <button ruMenuItemCheckbox [(checked)]="starred">Starred</button>
        <button ruMenuItemCheckbox [(checked)]="pinned">Pinned</button>
        <hr />
        <button ruMenuItem danger><ru-icon [icon]="trash" />Delete<ru-kbd keys="mod+backspace" /></button>
      </ru-menu>
    </ng-template>

    <ng-template #moveTo>
      <ru-menu>
        <button ruMenuItem><ru-icon [icon]="folder" />Aurora</button>
        <button ruMenuItem><ru-icon [icon]="folder" />Billing</button>
        <button ruMenuItem><ru-icon [icon]="folder" />Design system</button>
      </ru-menu>
    </ng-template>

    <ng-template #compact>
      <ru-menu variant="compact">
        <div ruMenuLabel>Issue</div>
        <button ruMenuItem><ru-icon [icon]="link" />Copy link<ru-kbd keys="mod+shift+c" /></button>
        <button ruMenuItem><ru-icon [icon]="star" />Add to favorites<ru-kbd keys="f" /></button>
        <button ruMenuItem><ru-icon [icon]="archive" />Archive<ru-kbd keys="e" /></button>
        <div ruMenuLabel>Sort by</div>
        <div ruMenuItemRadioGroup [(value)]="sort">
          <button ruMenuItemRadio value="updated">Updated</button>
          <button ruMenuItemRadio value="created">Created</button>
          <button ruMenuItemRadio value="priority">Priority</button>
        </div>
        <div ruMenuFooter>
          <span>Open <ru-kbd keys="enter" /></span>
          <span>Actions <ru-kbd keys="mod+k" /></span>
        </div>
      </ru-menu>
    </ng-template>
  `,
})
export class OvlMenuPage {
  protected readonly starred = signal(true);
  protected readonly pinned = signal(false);
  protected readonly sort = signal('updated');
  protected readonly chevronDown = ruChevronDown;
  protected readonly chevronRight = ruChevronRight;
  protected readonly more = ruMoreHorizontal;
  protected readonly pencil = ruPencil;
  protected readonly copy = ruCopy;
  protected readonly folder = ruFolder;
  protected readonly trash = ruTrash2;
  protected readonly link = ruLink;
  protected readonly star = ruStar;
  protected readonly archive = ruArchive;
}
