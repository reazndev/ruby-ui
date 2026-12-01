import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_MENU, RuIcon, RuKbd, RuLayer, RuShape, ruChevronRight, ruCopy, ruLayers, ruShare, ruTrash2 } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-ovl-context-menu-page',
  imports: [SC_KIT, RU_MENU, RuIcon, RuKbd, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Context menu" lede="Right-click or long press. The menu grows from the pointer; a submenu grows out of its row.">
      <sc-section title="Canvas">
        <div class="area" ruShape ruLayer="-2" [ruContextMenuTrigger]="canvas">Right-click or long press</div>
      </sc-section>
    </sc-page>

    <ng-template #canvas>
      <ru-context-menu>
        <button ruMenuItem><ru-icon [icon]="copy" />Copy<ru-kbd keys="mod+c" /></button>
        <button ruMenuItem><ru-icon [icon]="share" />Share<ru-kbd keys="mod+shift+s" /></button>
        <button ruMenuItem [ruSubmenuTrigger]="arrange"><ru-icon [icon]="layers" />Arrange<ru-icon [icon]="chevronRight" /></button>
        <hr />
        <button ruMenuItemCheckbox [(checked)]="grid">Show grid</button>
        <button ruMenuItemCheckbox [(checked)]="snap">Snap to grid</button>
        <hr />
        <button ruMenuItem danger disabled><ru-icon [icon]="trash" />Delete<ru-kbd keys="mod+backspace" /></button>
      </ru-context-menu>
    </ng-template>

    <ng-template #arrange>
      <ru-menu>
        <button ruMenuItem>Bring to front<ru-kbd keys="mod+shift+]" /></button>
        <button ruMenuItem>Bring forward<ru-kbd keys="mod+]" /></button>
        <button ruMenuItem>Send backward<ru-kbd keys="mod+[" /></button>
        <button ruMenuItem>Send to back<ru-kbd keys="mod+shift+[" /></button>
      </ru-menu>
    </ng-template>
  `,
  styles: `
    .area {
      display: grid;
      place-items: center;
      width: 100%;
      height: 220px;
      border-radius: 16px;
      color: var(--fg-3);
      font-size: 13px;
      user-select: none;
      -webkit-user-select: none;
    }
  `,
})
export class OvlContextMenuPage {
  protected readonly grid = signal(true);
  protected readonly snap = signal(false);
  protected readonly copy = ruCopy;
  protected readonly share = ruShare;
  protected readonly layers = ruLayers;
  protected readonly chevronRight = ruChevronRight;
  protected readonly trash = ruTrash2;
}
