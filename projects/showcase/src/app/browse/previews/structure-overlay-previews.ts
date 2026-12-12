import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  RU_DIALOG,
  RuDrawer,
  RuAvatar,
  RuButton,
  RuCopyButton,
  RuContextMenu,
  RuContextMenuTrigger,
  RuHoverCard,
  RuHoverCardTrigger,
  RuIcon,
  RuIconButton,
  RuKbd,
  RuLayer,
  RuMenu,
  RuMenuItem,
  RuPopover,
  RuPopoverTrigger,
  RuShape,
  RuSubmenuTrigger,
  ruCalendar,
  ruChevronRight,
  ruClock,
  ruCopy,
  ruExternalLink,
  ruLayers,
  ruMapPin,
  ruPencil,
  ruSettings,
  ruShare,
  ruStar,
  ruTrash2,
} from '@reazndev/ruby-ui';
import { REVIEWER } from '../../pages/demo-people';

/** Each popover springs out of its own trigger: Share below its button, Invite below the gear. */
@Component({
  selector: 'sc-popover-preview',
  imports: [RuButton, RuIconButton, RuCopyButton, RuPopover, RuPopoverTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button ruButton [icon]="share" [ruPopoverTrigger]="sharePanel">Share</button>
    <button ruIconButton variant="secondary" [icon]="settings" aria-label="Invite settings" [ruPopoverTrigger]="invitePanel"></button>
    <ng-template #sharePanel>
      <ru-popover>
        <div class="stack">
          <p class="title">Share project</p>
          <p class="muted">Anyone with the link can view.</p>
          <div class="link"><span>ruby.design/p/pesto</span><button ruCopyButton value="https://ruby.design/p/pesto" aria-label="Copy link"></button></div>
        </div>
      </ru-popover>
    </ng-template>
    <ng-template #invitePanel>
      <ru-popover>
        <div class="stack">
          <p class="title">Invite people</p>
          <p class="muted">They join as editors.</p>
          <button ruCopyButton value="https://ruby.design/p/pesto" size="sm">Copy invite link</button>
        </div>
      </ru-popover>
    </ng-template>
  `,
  styles: `
    :host { display: flex; gap: 8px; }
    .stack { display: grid; gap: 4px; width: 188px; font-size: 13px; }
    .title { margin: 0; font-weight: 650; }
    .muted { margin: 0 0 6px; color: var(--fg-2); font-size: 12px; }
    .link { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 12px; color: var(--fg-2); }
  `,
})
export class PopoverPreview {
  protected readonly share = ruShare;
  protected readonly settings = ruSettings;
}

/** A right-click opens the menu at the pointer; Arrange grows out of it as one fused surface. */
@Component({
  selector: 'sc-context-menu-preview',
  imports: [RuContextMenu, RuContextMenuTrigger, RuMenu, RuMenuItem, RuSubmenuTrigger, RuIcon, RuKbd, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="area" ruShape ruLayer="-1" [ruContextMenuTrigger]="canvas">Right-click or long press</div>
    <ng-template #canvas>
      <ru-context-menu>
        <button ruMenuItem><ru-icon [icon]="copy" />Copy<ru-kbd keys="mod+c" /></button>
        <button ruMenuItem><ru-icon [icon]="share" />Share</button>
        <button ruMenuItem [ruSubmenuTrigger]="arrange"><ru-icon [icon]="layers" />Arrange<ru-icon [icon]="chevron" /></button>
        <hr />
        <button ruMenuItem danger><ru-icon [icon]="trash" />Delete</button>
      </ru-context-menu>
    </ng-template>
    <ng-template #arrange>
      <ru-menu>
        <button ruMenuItem>Bring to front</button>
        <button ruMenuItem>Bring forward</button>
        <button ruMenuItem>Send backward</button>
      </ru-menu>
    </ng-template>
  `,
  styles: `
    :host { position: absolute; inset: 12px; }
    .area { position: absolute; inset: 0; display: grid; place-items: center; border-radius: calc(var(--r-card) - 12px); color: var(--fg-3); font-size: 13px; }
  `,
})
export class ContextMenuPreview {
  protected readonly copy = ruCopy;
  protected readonly share = ruShare;
  protected readonly layers = ruLayers;
  protected readonly chevron = ruChevronRight;
  protected readonly trash = ruTrash2;
}

/** A profile card points at the mention; a plain link preview grows from the next line. */
@Component({
  selector: 'sc-hover-card-preview',
  imports: [RuHoverCard, RuHoverCardTrigger, RuAvatar, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p>Reviewed by <span class="mention" [ruHoverCardTrigger]="profile">&#64;{{ reviewer.id }}</span> today.</p>
    <p>Read the <span class="mention" [ruHoverCardTrigger]="notes">motion notes</span>.</p>
    <ng-template #profile>
      <ru-hover-card>
        <div class="who">
          <ru-avatar [name]="reviewer.name" [size]="36" />
          <div><p class="title">{{ reviewer.name }}</p><p class="muted">Design engineer</p></div>
        </div>
        <p class="muted meta"><ru-icon [icon]="calendar" />Joined March 2024</p>
      </ru-hover-card>
    </ng-template>
    <ng-template #notes>
      <ru-hover-card [arrow]="false">
        <p class="title">Motion rules</p>
        <p class="muted">Origin, direction, blur and one speed.</p>
        <p class="muted meta"><ru-icon [icon]="external" />ruby.design/motion</p>
      </ru-hover-card>
    </ng-template>
  `,
  styles: `
    :host { display: grid; gap: 4px; font-size: 13px; color: var(--fg-2); }
    :host > p { margin: 0; }
    .mention { color: var(--accent-fg); font-weight: 600; }
    ru-hover-card { width: 176px; }
    .who { display: flex; align-items: center; gap: 10px; }
    .title { margin: 0; font-weight: 650; font-size: 13px; color: var(--fg); }
    .muted { margin: 0; font-size: 12px; color: var(--fg-2); }
    .meta { display: flex; align-items: center; gap: 6px; margin-top: 8px; }
  `,
})
export class HoverCardPreview {
  protected readonly reviewer = REVIEWER;
  protected readonly calendar = ruCalendar;
  protected readonly external = ruExternalLink;
}

@Component({
  selector: 'sc-dialog-preview',
  imports: [RU_DIALOG, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button ruButton [icon]="pencil" [ruDialogTrigger]="dialog">Rename</button>
    <ng-template #dialog>
      <ru-dialog>
        <h2 ruDialogTitle>Rename project</h2>
        <p ruDialogDescription>The new name shows up for everyone on the team.</p>
        <footer ruDialogActions>
          <button ruButton variant="ghost" ruDialogClose>Cancel</button>
          <button ruButton variant="primary" ruDialogClose>Save</button>
        </footer>
      </ru-dialog>
    </ng-template>
  `,
})
export class DialogPreview {
  protected readonly pencil = ruPencil;
}

@Component({
  selector: 'sc-drawer-preview',
  imports: [RU_DIALOG, RuDrawer, RuButton, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button ruButton [icon]="pin" [ruDialogTrigger]="drawer">Studio Pesto</button>
    <ng-template #drawer>
      <ru-drawer [snapPoints]="[0.45, 1]" label="Studio Pesto">
        <h2>Studio Pesto</h2>
        @for (r of rows; track r.label) {
          <p><ru-icon [icon]="r.icon" />{{ r.label }}</p>
        }
        <button ruButton ruDialogClose>Close</button>
      </ru-drawer>
    </ng-template>
  `,
  styles: 'p { display: flex; align-items: center; gap: 8px; }',
})
export class DrawerPreview {
  protected readonly pin = ruMapPin;
  protected readonly rows = [
    { label: 'Open until 22:00', icon: ruClock },
    { label: '4 Rue des Arts', icon: ruMapPin },
    { label: 'Rated 4.8', icon: ruStar },
  ];
}
