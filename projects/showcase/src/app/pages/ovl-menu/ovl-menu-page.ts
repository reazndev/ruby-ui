import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyKbd } from '@reazndev/ruby-ui/fields';
import {
  rubyArchive,
  rubyChevronDown,
  rubyChevronLeft,
  rubyChevronRight,
  rubyCopy,
  rubyFolder,
  RubyIcon,
  rubyLink,
  rubyMoreHorizontal,
  rubyPencil,
  rubyStar,
  rubyTrash2,
} from '@reazndev/ruby-ui/icons';
import { RubyMenuImports } from '@reazndev/ruby-ui/overlays';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';
import type { NgpPlacement } from 'ng-primitives/portal';

@Component({
  selector: 'sc-ovl-menu-page',
  imports: [
    SC_KIT,
    RubyMenuImports,
    RubyButton,
    RubyIconButton,
    RubyIcon,
    RubyKbd,
    RubySelect,
    RubySwitch,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Menu"
      lede="The highlight follows the pointer to the nearest item. A submenu grows out of its row as part of the same surface."
    >
      <sc-section title="Menu with a submenu">
        <button
          rubyButton
          [iconEnd]="chevronDown"
          [rubyMenuTrigger]="actions"
          >Actions</button
        >
      </sc-section>

      <sc-section title="Labels, radio rows and a disabled row">
        <ng-container *rubyLazy>
          <button
            rubyIconButton
            variant="secondary"
            [icon]="more"
            aria-label="More"
            [rubyMenuTrigger]="issue"
          ></button>
        </ng-container>
      </sc-section>

      <sc-section title="Submenu on the left, nested submenu">
        <ng-container *rubyLazy>
          <div class="end">
            <button
              rubyButton
              [iconEnd]="chevronDown"
              [rubyMenuTrigger]="leftward"
              rubyMenuTriggerPlacement="bottom-end"
              >Move</button
            >
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          placement: placement(),
          disabled: disabled(),
          itemDisabled: itemDisabled(),
          closeOnSelect: closeOnSelect(),
          danger: danger(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Placement
            <ruby-select
              [options]="placementOptions"
              [value]="placement()"
              (valueChange)="placement.set($event ?? 'bottom-start')"
              aria-label="Placement"
          /></label>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="itemDisabled">Disabled item</ruby-switch>
          <ruby-switch [(checked)]="closeOnSelect">Close on select</ruby-switch>
          <ruby-switch [(checked)]="danger">Danger</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <button
            rubyButton
            [iconEnd]="chevronDown"
            [rubyMenuTrigger]="playMenu"
            [rubyMenuTriggerPlacement]="placement()"
            [rubyMenuTriggerDisabled]="disabled()"
            >Actions</button
          >
          <ng-template #playMenu>
            <ruby-menu>
              <button
                rubyMenuItem
                [closeOnSelect]="closeOnSelect()"
                ><ruby-icon [icon]="pencil" />Rename</button
              >
              <button
                rubyMenuItem
                [disabled]="itemDisabled()"
                [closeOnSelect]="closeOnSelect()"
                ><ruby-icon [icon]="copy" />Duplicate</button
              >
              <hr />
              <button
                rubyMenuItem
                [danger]="danger()"
                [closeOnSelect]="closeOnSelect()"
                ><ruby-icon [icon]="trash" />Delete</button
              >
            </ruby-menu>
          </ng-template>
        </ng-container>
      </sc-section>
    </sc-page>

    <ng-template #actions>
      <ruby-menu>
        <button rubyMenuItem><ruby-icon [icon]="pencil" />Rename<ruby-kbd keys="r" /></button>
        <button rubyMenuItem><ruby-icon [icon]="copy" />Duplicate<ruby-kbd keys="mod+d" /></button>
        <button
          rubyMenuItem
          [rubySubmenuTrigger]="moveTo"
          ><ruby-icon [icon]="folder" />Move to<ruby-icon [icon]="chevronRight"
        /></button>
        <hr />
        <button
          rubyMenuItemCheckbox
          [(checked)]="starred"
          >Starred</button
        >
        <button
          rubyMenuItemCheckbox
          [(checked)]="pinned"
          >Pinned</button
        >
        <hr />
        <button
          rubyMenuItem
          danger
          ><ruby-icon [icon]="trash" />Delete<ruby-kbd keys="mod+backspace"
        /></button>
      </ruby-menu>
    </ng-template>

    <ng-template #moveTo>
      <ruby-menu>
        <button rubyMenuItem><ruby-icon [icon]="folder" />Pesto</button>
        <button rubyMenuItem><ruby-icon [icon]="folder" />Billing</button>
        <button rubyMenuItem><ruby-icon [icon]="folder" />Design system</button>
      </ruby-menu>
    </ng-template>

    <ng-template #issue>
      <ruby-menu>
        <div rubyMenuLabel>Issue</div>
        <button rubyMenuItem
          ><ruby-icon [icon]="link" />Copy link<ruby-kbd keys="mod+shift+c"
        /></button>
        <button rubyMenuItem
          ><ruby-icon [icon]="star" />Add to favorites<ruby-kbd keys="f"
        /></button>
        <button
          rubyMenuItem
          disabled
          ><ruby-icon [icon]="archive" />Archive<ruby-kbd keys="e"
        /></button>
        <div rubyMenuLabel>Sort by</div>
        <div
          rubyMenuItemRadioGroup
          [(value)]="sort"
        >
          <button
            rubyMenuItemRadio
            value="updated"
            >Updated</button
          >
          <button
            rubyMenuItemRadio
            value="created"
            >Created</button
          >
          <button
            rubyMenuItemRadio
            value="priority"
            >Priority</button
          >
        </div>
      </ruby-menu>
    </ng-template>

    <ng-template #leftward>
      <ruby-menu>
        <button rubyMenuItem><ruby-icon [icon]="pencil" />Rename</button>
        <button
          rubyMenuItem
          [rubySubmenuTrigger]="folders"
          rubySubmenuTriggerPlacement="left-start"
        >
          <ruby-icon [icon]="chevronLeft" />Move to
        </button>
        <button
          rubyMenuItem
          danger
          ><ruby-icon [icon]="trash" />Delete</button
        >
      </ruby-menu>
    </ng-template>

    <ng-template #folders>
      <ruby-menu>
        <button rubyMenuItem><ruby-icon [icon]="folder" />Pesto</button>
        <button
          rubyMenuItem
          [rubySubmenuTrigger]="years"
          rubySubmenuTriggerPlacement="left-start"
        >
          <ruby-icon [icon]="chevronLeft" />Archive
        </button>
        <button rubyMenuItem><ruby-icon [icon]="folder" />Billing</button>
        <button rubyMenuItem><ruby-icon [icon]="folder" />Design system</button>
        <button rubyMenuItem><ruby-icon [icon]="folder" />Marketing site</button>
      </ruby-menu>
    </ng-template>

    <ng-template #years>
      <ruby-menu>
        <button rubyMenuItem><ruby-icon [icon]="folder" />2025</button>
        <button rubyMenuItem><ruby-icon [icon]="folder" />2024</button>
      </ruby-menu>
    </ng-template>
  `,
  styles: `
    .end {
      display: flex;
      justify-content: flex-end;
      width: 100%;
    }
  `,
})
export class OvlMenuPage {
  protected readonly placement = signal<NgpPlacement>('bottom-start');
  protected readonly disabled = signal(false);
  protected readonly itemDisabled = signal(false);
  protected readonly closeOnSelect = signal(true);
  protected readonly danger = signal(true);
  protected readonly placementOptions = pickOptions<NgpPlacement>([
    'top-start',
    'top-end',
    'bottom-start',
    'bottom-end',
    'right-start',
    'left-start',
  ]);
  protected readonly starred = signal(true);
  protected readonly pinned = signal(false);
  protected readonly sort = signal('updated');
  protected readonly chevronDown = rubyChevronDown;
  protected readonly chevronLeft = rubyChevronLeft;
  protected readonly chevronRight = rubyChevronRight;
  protected readonly more = rubyMoreHorizontal;
  protected readonly pencil = rubyPencil;
  protected readonly copy = rubyCopy;
  protected readonly folder = rubyFolder;
  protected readonly trash = rubyTrash2;
  protected readonly link = rubyLink;
  protected readonly star = rubyStar;
  protected readonly archive = rubyArchive;
}
