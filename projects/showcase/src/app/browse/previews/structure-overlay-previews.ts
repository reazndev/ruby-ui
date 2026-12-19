import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton, RubyCopyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubyAvatar } from '@reazndev/ruby-ui/display';
import { RubyKbd } from '@reazndev/ruby-ui/fields';
import {
  rubyCalendar,
  rubyChevronRight,
  rubyClock,
  rubyCopy,
  rubyExternalLink,
  RubyIcon,
  rubyLayers,
  rubyMapPin,
  rubyPencil,
  rubySettings,
  rubyShare,
  rubyStar,
  rubyTrash2,
} from '@reazndev/ruby-ui/icons';
import {
  RubyContextMenu,
  RubyContextMenuTrigger,
  RubyDialogImports,
  RubyDrawer,
  RubyHoverCard,
  RubyHoverCardTrigger,
  RubyMenu,
  RubyMenuItem,
  RubyPopover,
  RubyPopoverTrigger,
  RubySubmenuTrigger,
} from '@reazndev/ruby-ui/overlays';
import { REVIEWER } from '@showcase/pages/demo-people';

/** Each popover springs out of its own trigger: Share below its button, Invite below the gear. */
@Component({
  selector: 'sc-popover-preview',
  imports: [RubyButton, RubyIconButton, RubyCopyButton, RubyPopover, RubyPopoverTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      rubyButton
      [icon]="share"
      [rubyPopoverTrigger]="sharePanel"
      >Share</button
    >
    <button
      rubyIconButton
      variant="secondary"
      [icon]="settings"
      aria-label="Invite settings"
      [rubyPopoverTrigger]="invitePanel"
    ></button>
    <ng-template #sharePanel>
      <ruby-popover>
        <div class="stack">
          <p class="title">Share project</p>
          <p class="muted">Anyone with the link can view.</p>
          <div class="link"
            ><span>ruby.design/p/pesto</span
            ><button
              rubyCopyButton
              value="https://ruby.design/p/pesto"
              aria-label="Copy link"
            ></button
          ></div>
        </div>
      </ruby-popover>
    </ng-template>
    <ng-template #invitePanel>
      <ruby-popover>
        <div class="stack">
          <p class="title">Invite people</p>
          <p class="muted">They join as editors.</p>
          <button
            rubyCopyButton
            value="https://ruby.design/p/pesto"
            size="sm"
            >Copy invite link</button
          >
        </div>
      </ruby-popover>
    </ng-template>
  `,
  styles: `
    :host {
      display: flex;
      gap: 8px;
    }
    .stack {
      display: grid;
      gap: 4px;
      width: 188px;
      font-size: 13px;
    }
    .title {
      margin: 0;
      font-weight: 650;
    }
    .muted {
      margin: 0 0 6px;
      color: var(--fg-2);
      font-size: 12px;
    }
    .link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 12px;
      color: var(--fg-2);
    }
  `,
})
export class PopoverPreview {
  protected readonly share = rubyShare;
  protected readonly settings = rubySettings;
}

/** A right-click opens the menu at the pointer; Arrange grows out of it as one fused surface. */
@Component({
  selector: 'sc-context-menu-preview',
  imports: [
    RubyContextMenu,
    RubyContextMenuTrigger,
    RubyMenu,
    RubyMenuItem,
    RubySubmenuTrigger,
    RubyIcon,
    RubyKbd,
    RubyShape,
    RubyLayer,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="area"
      rubyShape
      rubyLayer="-1"
      [rubyContextMenuTrigger]="canvas"
      >Right-click or long press</div
    >
    <ng-template #canvas>
      <ruby-context-menu>
        <button rubyMenuItem><ruby-icon [icon]="copy" />Copy<ruby-kbd keys="mod+c" /></button>
        <button rubyMenuItem><ruby-icon [icon]="share" />Share</button>
        <button
          rubyMenuItem
          [rubySubmenuTrigger]="arrange"
          ><ruby-icon [icon]="layers" />Arrange<ruby-icon [icon]="chevron"
        /></button>
        <hr />
        <button
          rubyMenuItem
          danger
          ><ruby-icon [icon]="trash" />Delete</button
        >
      </ruby-context-menu>
    </ng-template>
    <ng-template #arrange>
      <ruby-menu>
        <button rubyMenuItem>Bring to front</button>
        <button rubyMenuItem>Bring forward</button>
        <button rubyMenuItem>Send backward</button>
      </ruby-menu>
    </ng-template>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 12px;
    }
    .area {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      border-radius: calc(var(--r-card) - 12px);
      color: var(--fg-3);
      font-size: 13px;
    }
  `,
})
export class ContextMenuPreview {
  protected readonly copy = rubyCopy;
  protected readonly share = rubyShare;
  protected readonly layers = rubyLayers;
  protected readonly chevron = rubyChevronRight;
  protected readonly trash = rubyTrash2;
}

/** A profile card points at the mention; a plain link preview grows from the next line. */
@Component({
  selector: 'sc-hover-card-preview',
  imports: [RubyHoverCard, RubyHoverCardTrigger, RubyAvatar, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p
      >Reviewed by
      <span
        class="mention"
        [rubyHoverCardTrigger]="profile"
        >&#64;{{ reviewer.id }}</span
      >
      today.</p
    >
    <p
      >Read the
      <span
        class="mention"
        [rubyHoverCardTrigger]="notes"
        >motion notes</span
      >.</p
    >
    <ng-template #profile>
      <ruby-hover-card>
        <div class="who">
          <ruby-avatar
            [name]="reviewer.name"
            [size]="36"
          />
          <div
            ><p class="title">{{ reviewer.name }}</p
            ><p class="muted">Design engineer</p></div
          >
        </div>
        <p class="muted meta"><ruby-icon [icon]="calendar" />Joined March 2024</p>
      </ruby-hover-card>
    </ng-template>
    <ng-template #notes>
      <ruby-hover-card [arrow]="false">
        <p class="title">Motion rules</p>
        <p class="muted">Origin, direction, blur and one speed.</p>
        <p class="muted meta"><ruby-icon [icon]="external" />ruby.design/motion</p>
      </ruby-hover-card>
    </ng-template>
  `,
  styles: `
    :host {
      display: grid;
      gap: 4px;
      font-size: 13px;
      color: var(--fg-2);
    }
    :host > p {
      margin: 0;
    }
    .mention {
      color: var(--accent-fg);
      font-weight: 600;
    }
    ruby-hover-card {
      width: 176px;
    }
    .who {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .title {
      margin: 0;
      font-weight: 650;
      font-size: 13px;
      color: var(--fg);
    }
    .muted {
      margin: 0;
      font-size: 12px;
      color: var(--fg-2);
    }
    .meta {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
    }
  `,
})
export class HoverCardPreview {
  protected readonly reviewer = REVIEWER;
  protected readonly calendar = rubyCalendar;
  protected readonly external = rubyExternalLink;
}

@Component({
  selector: 'sc-dialog-preview',
  imports: [RubyDialogImports, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      rubyButton
      [icon]="pencil"
      [rubyDialogTrigger]="dialog"
      >Rename</button
    >
    <ng-template #dialog>
      <ruby-dialog>
        <h2 rubyDialogTitle>Rename project</h2>
        <p rubyDialogDescription>The new name shows up for everyone on the team.</p>
        <footer rubyDialogActions>
          <button
            rubyButton
            variant="ghost"
            rubyDialogClose
            >Cancel</button
          >
          <button
            rubyButton
            variant="primary"
            rubyDialogClose
            >Save</button
          >
        </footer>
      </ruby-dialog>
    </ng-template>
  `,
})
export class DialogPreview {
  protected readonly pencil = rubyPencil;
}

@Component({
  selector: 'sc-drawer-preview',
  imports: [RubyDialogImports, RubyDrawer, RubyButton, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      rubyButton
      [icon]="pin"
      [rubyDialogTrigger]="drawer"
      >Studio Pesto</button
    >
    <ng-template #drawer>
      <ruby-drawer
        [snapPoints]="[0.45, 1]"
        label="Studio Pesto"
      >
        <h2>Studio Pesto</h2>
        @for (r of rows; track r.label) {
          <p><ruby-icon [icon]="r.icon" />{{ r.label }}</p>
        }
        <button
          rubyButton
          rubyDialogClose
          >Close</button
        >
      </ruby-drawer>
    </ng-template>
  `,
  styles: 'p { display: flex; align-items: center; gap: 8px; }',
})
export class DrawerPreview {
  protected readonly pin = rubyMapPin;
  protected readonly rows = [
    { label: 'Open until 22:00', icon: rubyClock },
    { label: '4 Rue des Arts', icon: rubyMapPin },
    { label: 'Rated 4.8', icon: rubyStar },
  ];
}
