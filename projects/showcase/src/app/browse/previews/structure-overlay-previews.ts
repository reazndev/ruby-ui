import { ChangeDetectionStrategy, Component, input, signal, viewChildren } from '@angular/core';
import {
  RuAvatar,
  RuButton,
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
  ruLink,
  ruMapPin,
  ruPencil,
  ruSettings,
  ruShare,
  ruStar,
  ruTrash2,
} from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';
import { StageFloat } from './stage-float';

/** Each popover springs out of its own trigger: Share below its button, Invite below the gear. */
@Component({
  selector: 'sc-popover-preview',
  imports: [RuButton, RuIconButton, RuPopover, RuPopoverTrigger, StageFloat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button ruButton scStageFloat="popover" [icon]="share" [ruPopoverTrigger]="sharePanel">Share</button>
    <button ruIconButton scStageFloat="popover" variant="secondary" [icon]="settings" aria-label="Invite settings" [ruPopoverTrigger]="invitePanel"></button>
    <ng-template #sharePanel>
      <ru-popover>
        <div class="stack">
          <p class="title">Share project</p>
          <p class="muted">Anyone with the link can view.</p>
          <div class="link"><span>ruby.design/p/aurora</span><button ruIconButton variant="secondary" [icon]="copy" aria-label="Copy link"></button></div>
        </div>
      </ru-popover>
    </ng-template>
    <ng-template #invitePanel>
      <ru-popover>
        <div class="stack">
          <p class="title">Invite people</p>
          <p class="muted">They join as editors.</p>
          <button ruButton variant="primary" size="sm" [icon]="link">Copy invite link</button>
        </div>
      </ru-popover>
    </ng-template>
  `,
  styles: `
    :host { align-self: start; display: flex; gap: 8px; margin-top: 6px; }
    .stack { display: grid; gap: 4px; width: 188px; font-size: 13px; }
    .title { margin: 0; font-weight: 650; }
    .muted { margin: 0 0 6px; color: var(--fg-2); font-size: 12px; }
    .link { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 12px; color: var(--fg-2); }
  `,
})
export class PopoverPreview {
  protected readonly share = ruShare;
  protected readonly settings = ruSettings;
  protected readonly copy = ruCopy;
  protected readonly link = ruLink;
  private readonly triggers = viewChildren(StageFloat);

  constructor() {
    const open = (i: number | null) => () => this.triggers().forEach((t, j) => (j === i ? t.show() : t.hide()));
    previewLoop([open(null), open(0), open(null), open(1)]);
  }
}

/** A right-click opens the menu at the pointer; Arrange grows out of it as one fused surface. */
@Component({
  selector: 'sc-context-menu-preview',
  imports: [RuContextMenu, RuContextMenuTrigger, RuMenu, RuMenuItem, RuSubmenuTrigger, RuIcon, RuKbd, RuShape, RuLayer, StageFloat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="area" ruShape ruLayer="-1" scStageFloat="context" [ruContextMenuTrigger]="canvas">Right-click or long press</div>
    <ng-template #canvas>
      <ru-context-menu>
        <button ruMenuItem><ru-icon [icon]="copy" />Copy<ru-kbd keys="mod+c" /></button>
        <button ruMenuItem><ru-icon [icon]="share" />Share</button>
        <button ruMenuItem scStageFloat="submenu" [ruSubmenuTrigger]="arrange"><ru-icon [icon]="layers" />Arrange<ru-icon [icon]="chevron" /></button>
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
  private readonly floats = viewChildren(StageFloat);

  constructor() {
    const float = (kind: string) => this.floats().find((f) => f.kind() === kind);
    previewLoop([
      () => float('context')?.hide(),
      () => float('context')?.show([0.14, 0.1]),
      () => float('submenu')?.show(),
    ]);
  }
}

/** A profile card points at the mention; a plain link preview grows from the next line. */
@Component({
  selector: 'sc-hover-card-preview',
  imports: [RuHoverCard, RuHoverCardTrigger, RuAvatar, RuIcon, StageFloat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p>Reviewed by <span class="mention" scStageFloat="card" [ruHoverCardTrigger]="profile">&#64;mira</span> today.</p>
    <p>Read the <span class="mention" scStageFloat="card" [ruHoverCardTrigger]="notes">motion notes</span>.</p>
    <ng-template #profile>
      <ru-hover-card>
        <div class="who">
          <ru-avatar name="Mira Holt" [size]="36" />
          <div><p class="title">Mira Holt</p><p class="muted">Design engineer</p></div>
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
    :host { align-self: start; display: grid; gap: 4px; font-size: 13px; color: var(--fg-2); }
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
  protected readonly calendar = ruCalendar;
  protected readonly external = ruExternalLink;
  private readonly triggers = viewChildren(StageFloat);

  constructor() {
    const open = (i: number | null) => () => this.triggers().forEach((t, j) => (j === i ? t.show() : t.hide()));
    previewLoop([open(null), open(0), open(null), open(1)]);
  }
}

/**
 * A dialog in miniature, inside the card: the panel grows out of the trigger's box on the spring
 * over a dimmed stage and its content fades in late, then shrinks back into the trigger. A real
 * ru-dialog is modal (focus trap, scroll lock, page scrim), which a card must never be.
 */
@Component({
  selector: 'sc-mini-dialog',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-open]': 'open() ? "" : null' },
  template: `
    <div><ng-content select="[scTrigger]" /></div>
    <div class="scrim"></div>
    <div class="panel" ruShape ruLayer="1" role="presentation">
      <div class="body"><ng-content /></div>
    </div>
  `,
  styles: `
    :host { position: absolute; inset: 0; display: grid; place-items: center; }
    :host > * { grid-area: 1 / 1; }
    .scrim {
      align-self: stretch;
      justify-self: stretch;
      background: var(--scrim);
      opacity: 0;
      transition: opacity var(--t-enter) var(--ease-out);
    }
    .panel {
      width: min(232px, calc(100% - 24px));
      box-sizing: border-box;
      padding: 16px;
      border-radius: var(--r-card);
      opacity: 0;
      transform: scale(0.46, 0.24);
      transition:
        opacity var(--t-move) var(--ease-io),
        transform var(--t-move) var(--ease-io);
    }
    .body {
      display: grid;
      gap: 6px;
      opacity: 0;
      transition: opacity var(--t-hover) var(--ease-out);
    }
    :host([data-open]) {
      .scrim { opacity: 1; }
      .panel {
        opacity: 1;
        transform: none;
        transition:
          opacity var(--t-hover) var(--ease-out),
          transform var(--t-morph) var(--ease-spring);
      }
      .body { opacity: 1; transition-delay: calc(var(--t-morph) * 0.35); }
    }
  `,
})
export class MiniDialog {
  readonly open = input(false);
}

const MINI_DIALOG_STYLES = `
  .title { margin: 0; font-size: 15px; font-weight: 650; letter-spacing: -0.01em; }
  .muted { margin: 0; color: var(--fg-2); font-size: 12px; line-height: 1.45; }
  .actions { display: flex; justify-content: flex-end; gap: 6px; margin-top: 8px; }
`;

/** The Rename dialog grows out of its button and shrinks back into it. */
@Component({
  selector: 'sc-dialog-preview',
  imports: [MiniDialog, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-mini-dialog [open]="open()">
      <button scTrigger ruButton [icon]="pencil">Rename</button>
      <p class="title">Rename project</p>
      <p class="muted">The new name shows up for everyone on the team.</p>
      <div class="actions">
        <button ruButton size="sm" variant="ghost">Cancel</button>
        <button ruButton size="sm" variant="primary">Save</button>
      </div>
    </sc-mini-dialog>
  `,
  styles: MINI_DIALOG_STYLES,
})
export class DialogPreview {
  protected readonly pencil = ruPencil;
  protected readonly open = signal(false);

  constructor() {
    previewLoop([() => this.open.set(false), () => this.open.set(true)]);
  }
}

/** The danger confirmation grows out of Delete, with the risky action on the right. */
@Component({
  selector: 'sc-alert-dialog-preview',
  imports: [MiniDialog, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-mini-dialog [open]="open()">
      <button scTrigger ruButton variant="danger" [icon]="trash">Delete project</button>
      <p class="title">Delete Aurora?</p>
      <p class="muted">Its 48 issues go with it. This can't be undone.</p>
      <div class="actions">
        <button ruButton size="sm" variant="ghost">Cancel</button>
        <button ruButton size="sm" variant="danger">Delete</button>
      </div>
    </sc-mini-dialog>
  `,
  styles: MINI_DIALOG_STYLES,
})
export class AlertDialogPreview {
  protected readonly trash = ruTrash2;
  protected readonly open = signal(false);

  constructor() {
    previewLoop([() => this.open.set(false), () => this.open.set(true)]);
  }
}

type DrawerState = 'snap' | 'full' | 'closed' | 'side';

/**
 * A drawer in miniature, with the card as the screen: the bottom sheet rests at its lower snap
 * point, pulls up to full, drops back and closes; then the side sheet slides in from the right.
 */
@Component({
  selector: 'sc-drawer-preview',
  imports: [RuShape, RuLayer, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-state]': 'state()' },
  template: `
    @for (w of page; track $index) {
      <span class="line" [style.width.%]="w"></span>
    }
    <div class="scrim"></div>
    <div class="sheet bottom" ruShape ruLayer="1">
      <span class="handle" ruShape ruLayer="-1"></span>
      <p class="title">Studio Aurora</p>
      <p class="muted">Drag up for the full sheet.</p>
      @for (r of rows; track r.label) {
        <p class="row"><ru-icon [icon]="r.icon" />{{ r.label }}</p>
      }
    </div>
    <div class="sheet side" ruShape ruLayer="1">
      <p class="title">Filters</p>
      @for (r of rows; track r.label) {
        <p class="row"><ru-icon [icon]="r.icon" />{{ r.label }}</p>
      }
    </div>
  `,
  styles: `
    :host { position: absolute; inset: 0; display: grid; align-content: start; gap: 12px; padding: 18px; overflow: hidden; font-size: 12px; }
    .line { height: 7px; border-radius: 4px; background: var(--fg-3); opacity: 0.3; }
    .scrim { position: absolute; inset: 0; background: var(--scrim); opacity: 0; transition: opacity var(--t-enter) var(--ease-out); }
    .sheet {
      position: absolute;
      box-sizing: border-box;
      display: grid;
      align-content: start;
      gap: 6px;
      transition: transform var(--t-morph) var(--ease-out);
    }
    .bottom {
      left: 12px;
      right: 12px;
      bottom: 0;
      height: calc(100% - 20px);
      padding: 8px 16px 16px;
      border-radius: var(--r-card) var(--r-card) 0 0;
      transform: translateY(100%);
    }
    .side {
      top: 8px;
      right: 8px;
      bottom: 8px;
      width: 58%;
      padding: 14px;
      border-radius: var(--r-card);
      transform: translateX(calc(100% + 8px));
    }
    .handle { justify-self: center; width: 32px; height: 5px; margin-bottom: 6px; border-radius: 999px; }
    .title { margin: 0; font-size: 13px; font-weight: 650; }
    .muted { margin: 0 0 4px; color: var(--fg-2); }
    .row { display: flex; align-items: center; gap: 8px; margin: 0; padding: 4px 0; color: var(--fg-2); }
    :host(:not([data-state='closed'])) .scrim { opacity: 1; }
    :host([data-state='snap']) .bottom { transform: translateY(55%); }
    :host([data-state='full']) .bottom { transform: none; }
    :host([data-state='side']) .side { transform: none; }
  `,
})
export class DrawerPreview {
  protected readonly rows = [
    { label: 'Open until 22:00', icon: ruClock },
    { label: '4 Rue des Arts', icon: ruMapPin },
    { label: 'Rated 4.8', icon: ruStar },
  ];
  protected readonly page = [70, 90, 55, 80, 64, 86, 50];
  protected readonly state = signal<DrawerState>('snap');

  constructor() {
    previewLoop((['snap', 'full', 'snap', 'closed', 'side', 'closed'] as const).map((s) => () => {
      this.state.set(s);
      return s === 'closed' ? 900 : undefined;
    }));
  }
}
