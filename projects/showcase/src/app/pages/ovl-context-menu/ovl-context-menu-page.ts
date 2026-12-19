import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyKbd } from '@reazndev/ruby-ui/fields';
import {
  rubyChevronRight,
  rubyCopy,
  RubyIcon,
  rubyLayers,
  rubyShare,
  rubyTrash2,
} from '@reazndev/ruby-ui/icons';
import { RubyMenuImports } from '@reazndev/ruby-ui/overlays';
import { SC_KIT } from '@showcase/kit/kit';

@Component({
  selector: 'sc-ovl-context-menu-page',
  imports: [SC_KIT, RubyMenuImports, RubyIcon, RubyKbd, RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Context menu"
      lede="Right-click or long press. The menu grows from the pointer; a submenu grows out of its row."
    >
      <sc-section title="Canvas">
        <div
          class="area"
          rubyShape
          rubyLayer="-1"
          [rubyContextMenuTrigger]="canvas"
          >Right-click or long press</div
        >
      </sc-section>
    </sc-page>

    <ng-template #canvas>
      <ruby-context-menu>
        <button rubyMenuItem><ruby-icon [icon]="copy" />Copy<ruby-kbd keys="mod+c" /></button>
        <button rubyMenuItem
          ><ruby-icon [icon]="share" />Share<ruby-kbd keys="mod+shift+s"
        /></button>
        <button
          rubyMenuItem
          [rubySubmenuTrigger]="arrange"
          ><ruby-icon [icon]="layers" />Arrange<ruby-icon [icon]="chevronRight"
        /></button>
        <hr />
        <button
          rubyMenuItemCheckbox
          [(checked)]="grid"
          >Show grid</button
        >
        <button
          rubyMenuItemCheckbox
          [(checked)]="snap"
          >Snap to grid</button
        >
        <hr />
        <button
          rubyMenuItem
          danger
          disabled
          ><ruby-icon [icon]="trash" />Delete<ruby-kbd keys="mod+backspace"
        /></button>
      </ruby-context-menu>
    </ng-template>

    <ng-template #arrange>
      <ruby-menu>
        <button rubyMenuItem>Bring to front<ruby-kbd keys="mod+shift+]" /></button>
        <button rubyMenuItem>Bring forward<ruby-kbd keys="mod+]" /></button>
        <button rubyMenuItem>Send backward<ruby-kbd keys="mod+[" /></button>
        <button rubyMenuItem>Send to back<ruby-kbd keys="mod+shift+[" /></button>
      </ruby-menu>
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
  protected readonly copy = rubyCopy;
  protected readonly share = rubyShare;
  protected readonly layers = rubyLayers;
  protected readonly chevronRight = rubyChevronRight;
  protected readonly trash = rubyTrash2;
}
