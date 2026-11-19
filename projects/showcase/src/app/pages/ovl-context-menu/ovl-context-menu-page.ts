import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_MENU, RuIcon, RuKbd, RuLayer, RuShape, ruCopy, ruDownload, ruFile, ruImage, ruPencil, ruShare, ruTrash2 } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-ovl-context-menu-page',
  imports: [SC_KIT, RU_MENU, RuIcon, RuKbd, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Context menu" lede="Right-click or long press. The menu grows from the pointer.">
      <sc-versions>
        <sc-version name="A" label="Canvas">
          <div class="area" ruShape ruLayer="-2" [ruContextMenuTrigger]="canvas">Right-click or long press</div>
        </sc-version>
        <sc-version name="B" label="File cards">
          <div class="files">
            @for (f of files; track f.name) {
              <div class="file" ruShape ruLayer="1" tabindex="0" [ruContextMenuTrigger]="fileMenu" [ruContextMenuTriggerContext]="f.name">
                <ru-icon [icon]="f.icon" />
                <span>{{ f.name }}</span>
              </div>
            }
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>

    <ng-template #canvas>
      <ru-context-menu>
        <button ruMenuItem><ru-icon [icon]="copy" />Copy<ru-kbd keys="mod+c" /></button>
        <button ruMenuItem><ru-icon [icon]="share" />Share<ru-kbd keys="mod+shift+s" /></button>
        <hr />
        <button ruMenuItemCheckbox [(checked)]="grid">Show grid</button>
        <button ruMenuItemCheckbox [(checked)]="snap">Snap to grid</button>
      </ru-context-menu>
    </ng-template>

    <ng-template #fileMenu let-name>
      <ru-context-menu variant="compact">
        <div ruMenuLabel>{{ name() }}</div>
        <button ruMenuItem><ru-icon [icon]="pencil" />Rename<ru-kbd keys="r" /></button>
        <button ruMenuItem><ru-icon [icon]="download" />Download<ru-kbd keys="mod+s" /></button>
        <hr />
        <button ruMenuItem danger><ru-icon [icon]="trash" />Delete<ru-kbd keys="mod+backspace" /></button>
      </ru-context-menu>
    </ng-template>
  `,
  styles: `
    .area {
      display: grid;
      place-items: center;
      width: 100%;
      height: 160px;
      border-radius: 16px;
      color: var(--fg-3);
      font-size: 13px;
      user-select: none;
      -webkit-user-select: none;
    }
    .files { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; width: 100%; }
    .file {
      display: grid;
      justify-items: center;
      gap: 8px;
      padding: 18px 8px 12px;
      border-radius: 16px;
      font-size: 12px;
      color: var(--fg-2);
      user-select: none;
      -webkit-user-select: none;
      outline: none;
    }
    .file ru-icon { font-size: 22px; color: var(--fg-3); }
    .file span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  `,
})
export class OvlContextMenuPage {
  protected readonly grid = signal(true);
  protected readonly snap = signal(false);
  protected readonly files = [
    { name: 'brief.pdf', icon: ruFile },
    { name: 'cover.png', icon: ruImage },
    { name: 'notes.md', icon: ruFile },
  ];
  protected readonly copy = ruCopy;
  protected readonly share = ruShare;
  protected readonly pencil = ruPencil;
  protected readonly download = ruDownload;
  protected readonly trash = ruTrash2;
}
