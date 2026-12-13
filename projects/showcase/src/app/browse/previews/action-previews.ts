import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild, viewChildren } from '@angular/core';
import {
  RuActionBar,
  RuButton,
  RuButtonGroup,
  RuCopyButton,
  RuFab,
  RuHoldButton,
  RuIconButton,
  RuLayer,
  RuLink,
  RuShape,
  RuToggleButton,
  RuToolbar,
  RuToolbarGroup,
  RuToolbarItem,
  RuToolbarSeparator,
  RuToolbarToggle,
  ruAlignCenter,
  ruAlignLeft,
  ruAlignRight,
  ruArchive,
  ruBell,
  ruBellOff,
  ruBold,
  ruCheck,
  ruChevronLeft,
  ruChevronRight,
  ruClock,
  ruCopy,
  ruHeart,
  ruItalic,
  ruMoreHorizontal,
  ruPencil,
  ruPlus,
  ruShare,
  ruTrash2,
  ruUnderline,
  ruUndo2,
} from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';
import { hot, pointAt, pointer, press } from './sim';

/** Shows one of `els` hovered (and pressed when `down`), or none. */
function point(els: readonly ElementRef<HTMLElement>[], i: number | null, down = false): void {
  els.forEach((el, j) => {
    hot(el.nativeElement, i === j);
    press(el.nativeElement, down && i === j);
  });
}

/** The ghost squares light up under a passing pointer; the secondary circle loads. */
@Component({
  selector: 'sc-icon-button-preview',
  imports: [RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      @for (i of ghosts; track i.label) {
        <button #ghost ruIconButton [icon]="i.icon" [aria-label]="i.label"></button>
      }
    </div>
    <div class="row">
      <button ruIconButton variant="secondary" round [icon]="share" aria-label="Share" [loading]="loading()"></button>
      <button ruIconButton variant="primary" round [icon]="plus" aria-label="New"></button>
    </div>
  `,
  styles: ':host { display: grid; justify-items: center; gap: 14px; } .row { display: flex; gap: 6px; }',
})
export class IconButtonPreview {
  protected readonly ghosts = [
    { icon: ruCopy, label: 'Copy' },
    { icon: ruHeart, label: 'Like' },
    { icon: ruBell, label: 'Notifications' },
    { icon: ruMoreHorizontal, label: 'More' },
  ];
  protected readonly share = ruShare;
  protected readonly plus = ruPlus;
  protected readonly loading = signal(false);
  private readonly items = viewChildren('ghost', { read: ElementRef });

  constructor() {
    const at = (i: number | null, down = false) => () => {
      point(this.items(), i, down);
      return down ? 400 : 900;
    };
    previewLoop([
      () => {
        at(null)();
        this.loading.set(false);
      },
      at(0),
      at(1),
      at(1, true),
      at(2),
      at(3),
      () => {
        at(null)();
        this.loading.set(true);
        return 1800;
      },
    ]);
  }
}

/** A pointer runs along the joined segments and presses one. */
@Component({
  selector: 'sc-button-group-preview',
  imports: [RuButtonGroup, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-button-group aria-label="Align">
      <button #seg ruButton size="sm" [icon]="left">Left</button>
      <button #seg ruButton size="sm" [icon]="center">Center</button>
      <button #seg ruButton size="sm" [icon]="right">Right</button>
    </ru-button-group>
    <ru-button-group variant="primary" aria-label="Page">
      <button #seg ruButton [icon]="prev">Back</button>
      <button #seg ruButton [iconEnd]="next">Next</button>
    </ru-button-group>
  `,
  styles: ':host { display: grid; justify-items: center; gap: 14px; }',
})
export class ButtonGroupPreview {
  protected readonly left = ruAlignLeft;
  protected readonly center = ruAlignCenter;
  protected readonly right = ruAlignRight;
  protected readonly prev = ruChevronLeft;
  protected readonly next = ruChevronRight;
  private readonly segs = viewChildren('seg', { read: ElementRef });

  constructor() {
    const at = (i: number | null, down = false) => () => {
      point(this.segs(), i, down);
      return down ? 400 : 900;
    };
    previewLoop([at(null), at(0), at(1), at(1, true), at(2), at(4), at(4, true), at(3)]);
  }
}

/** Formatting toggles rise into raised caps and fall back to ghosts; the bell morphs as it mutes. */
@Component({
  selector: 'sc-toggle-button-preview',
  imports: [RuToggleButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      @for (m of marks; track m.label; let i = $index) {
        <button ruToggleButton iconOnly [icon]="m.icon" [aria-label]="m.label" [selected]="on()[i]"></button>
      }
    </div>
    <button ruToggleButton [icon]="bell" [iconOn]="bellOff" [selected]="muted()">Mute</button>
  `,
  styles: ':host { display: grid; justify-items: center; gap: 12px; } .row { display: flex; gap: 6px; }',
})
export class ToggleButtonPreview {
  protected readonly marks = [
    { icon: ruBold, label: 'Bold' },
    { icon: ruItalic, label: 'Italic' },
    { icon: ruUnderline, label: 'Underline' },
  ];
  protected readonly bell = ruBell;
  protected readonly bellOff = ruBellOff;
  protected readonly on = signal([true, false, false]);
  protected readonly muted = signal(false);

  constructor() {
    previewLoop([
      () => {
        this.on.set([true, false, false]);
        this.muted.set(false);
      },
      () => this.on.set([true, true, false]),
      () => this.muted.set(true),
      () => this.on.set([false, true, true]),
      () => this.muted.set(false),
    ]);
  }
}

/** The icon copies and morphs into a check; the labelled button swaps its text too. */
@Component({
  selector: 'sc-copy-button-preview',
  imports: [RuCopyButton, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="snippet" ruShape ruLayer="-1">
      <code>npm i &#64;reazndev/ruby-ui</code>
      <button ruCopyButton value="npm i @reazndev/ruby-ui" aria-label="Copy command"></button>
    </div>
    <button ruCopyButton value="https://ruby.dev/r/8f2a">Copy link</button>
  `,
  styles: `
    :host { display: grid; justify-items: center; gap: 14px; }
    .snippet { display: inline-flex; align-items: center; gap: 10px; padding: 4px 4px 4px 14px; border-radius: 14px; }
    code { font: 500 12px ui-monospace, monospace; color: var(--fg-2); white-space: nowrap; }
  `,
})
export class CopyButtonPreview {
  private readonly buttons = viewChildren(RuCopyButton);

  constructor() {
    // Sets the copied state directly: a preview never writes to the user's clipboard.
    const copied = (i: number | null) => () => {
      this.buttons().forEach((b, j) => b.copied.set(i === j));
      return i === null ? 1000 : 1800;
    };
    previewLoop([copied(null), copied(0), copied(null), copied(1)]);
  }
}

/** The faint underline darkens to full ink as if hovered, first inline, then on the external link. */
@Component({
  selector: 'sc-link-preview',
  imports: [RuLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p>Read the <a ruLink [style.--link-line]="lit() === 0 ? 'currentColor' : null">changelog</a> first.</p>
    <a ruLink external [style.--link-line]="lit() === 1 ? 'currentColor' : null">Angular docs</a>
  `,
  styles: `
    :host { display: grid; justify-items: center; gap: 12px; font-size: 14px; }
    p { margin: 0; color: var(--fg-2); }
  `,
})
export class LinkPreview {
  protected readonly lit = signal<number | null>(null);

  constructor() {
    previewLoop([null, 0, null, 1].map((i) => () => this.lit.set(i)), 1500);
  }
}

/** Selected toggles that sit side by side fuse into one raised run and split again. */
@Component({
  selector: 'sc-toolbar-preview',
  imports: [RuToolbar, RuToolbarGroup, RuToolbarToggle, RuToolbarItem, RuToolbarSeparator, RuToggleButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-toolbar aria-label="Format">
      @for (m of marks; track m.label; let i = $index) {
        <button ruToggleButton ruToolbarItem iconOnly [icon]="m.icon" [aria-label]="m.label" [selected]="marked()[i]"></button>
      }
      <ru-toolbar-separator />
      <ru-toolbar-group type="single" [(value)]="align" aria-label="Align">
        @for (a of aligns; track a.label) {
          <button [ruToolbarToggle]="a.label" iconOnly [icon]="a.icon" [aria-label]="a.label"></button>
        }
      </ru-toolbar-group>
    </ru-toolbar>
  `,
})
export class ToolbarPreview {
  protected readonly marks = [
    { icon: ruBold, label: 'Bold' },
    { icon: ruItalic, label: 'Italic' },
    { icon: ruUnderline, label: 'Underline' },
  ];
  protected readonly aligns = [
    { icon: ruAlignLeft, label: 'Left' },
    { icon: ruAlignCenter, label: 'Center' },
    { icon: ruAlignRight, label: 'Right' },
  ];
  protected readonly marked = signal([true, false, false]);
  protected readonly align = signal(['Left']);

  constructor() {
    previewLoop([
      () => {
        this.marked.set([true, false, false]);
        this.align.set(['Left']);
      },
      () => this.marked.set([true, true, false]),
      () => this.marked.set([true, true, true]),
      () => this.align.set(['Center']),
      () => this.marked.set([true, false, true]),
      () => this.align.set(['Right']),
    ]);
  }
}

/** One tooltip slides from action to action and swaps its label in the direction of travel. */
@Component({
  selector: 'sc-action-bar-preview',
  imports: [RuActionBar, RuButton, RuIconButton, RuToolbarItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-action-bar aria-label="Message">
      <button ruButton ruToolbarItem variant="ghost" [icon]="reply">Reply</button>
      <button ruIconButton ruToolbarItem [icon]="archive" aria-label="Archive" aria-keyshortcuts="E"></button>
      <button ruIconButton ruToolbarItem [icon]="snooze" aria-label="Snooze" aria-keyshortcuts="H"></button>
      <button ruIconButton ruToolbarItem [icon]="trash" aria-label="Delete" aria-keyshortcuts="#"></button>
    </ru-action-bar>
  `,
  styles: ':host { margin-top: 36px; }',
})
export class ActionBarPreview {
  protected readonly reply = ruUndo2;
  protected readonly archive = ruArchive;
  protected readonly snooze = ruClock;
  protected readonly trash = ruTrash2;
  private readonly bar = viewChild.required(RuActionBar, { read: ElementRef });
  private readonly items = viewChildren(RuToolbarItem, { read: ElementRef });

  constructor() {
    const at = (i: number | null) => () => {
      pointAt(this.bar().nativeElement, i === null ? null : this.items()[i].nativeElement);
      return 1100;
    };
    previewLoop([at(null), at(1), at(2), at(3), at(2), at(1)]);
  }
}

/** Held, the fill sweeps across; let go early and it drains; held to the end, it deletes. */
@Component({
  selector: 'sc-hold-button-preview',
  imports: [RuHoldButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button ruHoldButton [icon]="done() ? check : trash" (confirm)="done.set(true)">{{ done() ? 'Deleted' : 'Delete' }}</button>`,
})
export class HoldButtonPreview {
  protected readonly trash = ruTrash2;
  protected readonly check = ruCheck;
  protected readonly done = signal(false);
  private readonly button = viewChild.required(RuHoldButton, { read: ElementRef });

  constructor() {
    const send = (type: string, hold: number) => () => {
      pointer(this.button().nativeElement, type);
      return hold;
    };
    previewLoop([
      () => {
        this.done.set(false);
        return 1200;
      },
      send('pointerdown', 550),
      send('pointerup', 900),
      // Longer than the hold time, which scales with the same speed factor as this step.
      send('pointerdown', 1400),
      send('pointerup', 1800),
    ]);
  }
}

/** The floating button folds into a circle as the feed scrolls down and unfolds on the way up. */
@Component({
  selector: 'sc-fab-preview',
  imports: [RuFab],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="feed" [class.down]="tucked()">
      @for (w of lines; track $index) {
        <span class="line" [style.width.%]="w"></span>
      }
    </div>
    <button class="fab" ruFab [icon]="pencil" [tucked]="tucked()">Compose</button>
  `,
  styles: `
    :host { position: absolute; inset: 0; overflow: hidden; }
    .feed { display: grid; gap: 12px; padding: 22px 24px; transition: transform var(--t-morph) var(--ease-io); }
    .feed.down { transform: translateY(-40px); }
    .line { height: 8px; border-radius: 4px; background: var(--fg-3); opacity: 0.25; }
    :host .fab { position: absolute; right: 16px; bottom: 16px; }
  `,
})
export class FabPreview {
  protected readonly pencil = ruPencil;
  protected readonly lines = [70, 92, 55, 84, 62, 90, 48, 76, 66];
  protected readonly tucked = signal(false);

  constructor() {
    previewLoop([false, true].map((t) => () => this.tucked.set(t)));
  }
}
