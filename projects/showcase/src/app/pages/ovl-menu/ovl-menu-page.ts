import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RU_MENU,
  RuButton,
  RuIcon,
  RuIconButton,
  RuKbd,
  ruArchive,
  ruChevronDown,
  ruChevronLeft,
  ruChevronRight,
  ruCopy,
  ruFolder,
  ruLink,
  ruMoreHorizontal,
  ruPencil,
  ruStar,
  ruTrash2,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-ovl-menu-page',
  imports: [SC_KIT, RU_MENU, RuButton, RuIconButton, RuIcon, RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Menu" lede="One highlight springs between items; the nearest item is always hovered. A submenu grows out of its row as part of the same surface.">
      <sc-section title="Menu with a submenu">
        <button ruButton [iconEnd]="chevronDown" [ruMenuTrigger]="actions">Actions</button>
      </sc-section>

      <sc-section title="Labels, radio rows and a disabled row">
        <button ruIconButton variant="secondary" [icon]="more" aria-label="More" [ruMenuTrigger]="issue"></button>
      </sc-section>

      <sc-section title="Submenu on the left, nested submenu">
        <div class="end">
          <button ruButton [iconEnd]="chevronDown" [ruMenuTrigger]="leftward" ruMenuTriggerPlacement="bottom-end">Move</button>
        </div>
      </sc-section>
    </sc-page>

    <ng-template #actions>
      <ru-menu>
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

    <ng-template #issue>
      <ru-menu>
        <div ruMenuLabel>Issue</div>
        <button ruMenuItem><ru-icon [icon]="link" />Copy link<ru-kbd keys="mod+shift+c" /></button>
        <button ruMenuItem><ru-icon [icon]="star" />Add to favorites<ru-kbd keys="f" /></button>
        <button ruMenuItem disabled><ru-icon [icon]="archive" />Archive<ru-kbd keys="e" /></button>
        <div ruMenuLabel>Sort by</div>
        <div ruMenuItemRadioGroup [(value)]="sort">
          <button ruMenuItemRadio value="updated">Updated</button>
          <button ruMenuItemRadio value="created">Created</button>
          <button ruMenuItemRadio value="priority">Priority</button>
        </div>
      </ru-menu>
    </ng-template>

    <ng-template #leftward>
      <ru-menu>
        <button ruMenuItem><ru-icon [icon]="pencil" />Rename</button>
        <button ruMenuItem [ruSubmenuTrigger]="folders" ruSubmenuTriggerPlacement="left-start">
          <ru-icon [icon]="chevronLeft" />Move to
        </button>
        <button ruMenuItem danger><ru-icon [icon]="trash" />Delete</button>
      </ru-menu>
    </ng-template>

    <ng-template #folders>
      <ru-menu>
        <button ruMenuItem><ru-icon [icon]="folder" />Aurora</button>
        <button ruMenuItem [ruSubmenuTrigger]="years" ruSubmenuTriggerPlacement="left-start">
          <ru-icon [icon]="chevronLeft" />Archive
        </button>
        <button ruMenuItem><ru-icon [icon]="folder" />Billing</button>
        <button ruMenuItem><ru-icon [icon]="folder" />Design system</button>
        <button ruMenuItem><ru-icon [icon]="folder" />Marketing site</button>
      </ru-menu>
    </ng-template>

    <ng-template #years>
      <ru-menu>
        <button ruMenuItem><ru-icon [icon]="folder" />2025</button>
        <button ruMenuItem><ru-icon [icon]="folder" />2024</button>
      </ru-menu>
    </ng-template>
  `,
  styles: `
    .end { display: flex; justify-content: flex-end; width: 100%; }
  `,
})
export class OvlMenuPage {
  protected readonly starred = signal(true);
  protected readonly pinned = signal(false);
  protected readonly sort = signal('updated');
  protected readonly chevronDown = ruChevronDown;
  protected readonly chevronLeft = ruChevronLeft;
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
