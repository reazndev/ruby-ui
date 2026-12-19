import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import {
  RubyButton,
  RubyButtonGroup,
  RubyCopyButton,
  RubyFab,
  RubyHoldButton,
  RubyIconButton,
  RubyLink,
  RubyToggleButton,
  RubyToolbarImports,
} from '@reazndev/ruby-ui/actions';
import {
  rubyAlignCenter,
  rubyAlignLeft,
  rubyAlignRight,
  rubyBell,
  rubyBellOff,
  rubyBold,
  rubyCheck,
  rubyChevronLeft,
  rubyChevronRight,
  rubyCopy,
  rubyHeart,
  rubyItalic,
  rubyMoreHorizontal,
  rubyPencil,
  rubyPlus,
  rubyShare,
  rubyTrash2,
  rubyUnderline,
} from '@reazndev/ruby-ui/icons';
import { RubySeparator } from '@reazndev/ruby-ui/layout';
import { previewLoop } from '@showcase/browse/preview';

@Component({
  selector: 'sc-icon-button-preview',
  imports: [RubyIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      @for (i of ghosts; track i.label) {
        <button
          rubyIconButton
          [icon]="i.icon"
          [aria-label]="i.label"
        ></button>
      }
    </div>
    <div class="row">
      <button
        rubyIconButton
        variant="secondary"
        round
        [icon]="share"
        aria-label="Share"
      ></button>
      <button
        rubyIconButton
        variant="primary"
        round
        [icon]="plus"
        aria-label="New"
      ></button>
    </div>
  `,
  styles:
    ':host { display: grid; justify-items: center; gap: 14px; } .row { display: flex; gap: 6px; }',
})
export class IconButtonPreview {
  protected readonly ghosts = [
    { icon: rubyCopy, label: 'Copy' },
    { icon: rubyHeart, label: 'Like' },
    { icon: rubyBell, label: 'Notifications' },
    { icon: rubyMoreHorizontal, label: 'More' },
  ];
  protected readonly share = rubyShare;
  protected readonly plus = rubyPlus;
}

@Component({
  selector: 'sc-button-group-preview',
  imports: [RubyButtonGroup, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-button-group aria-label="Align">
      @for (option of options; track option.label; let i = $index) {
        <button
          rubyButton
          size="sm"
          [icon]="option.icon"
          [attr.aria-pressed]="alignment() === i"
          (click)="alignment.set(i)"
        >
          {{ option.label }}
        </button>
      }
    </ruby-button-group>
    <ruby-button-group
      variant="primary"
      aria-label="Change alignment"
    >
      <button
        rubyButton
        [icon]="prev"
        (click)="move(-1)"
        >Back</button
      >
      <button
        rubyButton
        [iconEnd]="next"
        (click)="move(1)"
        >Next</button
      >
    </ruby-button-group>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 14px;
    }
    button[aria-pressed='true'] {
      color: var(--accent-fg);
    }
  `,
})
export class ButtonGroupPreview {
  protected readonly options = [
    { icon: rubyAlignLeft, label: 'Left' },
    { icon: rubyAlignCenter, label: 'Center' },
    { icon: rubyAlignRight, label: 'Right' },
  ];
  protected readonly alignment = signal(0);
  protected readonly prev = rubyChevronLeft;
  protected readonly next = rubyChevronRight;

  protected move(step: number): void {
    this.alignment.update((i) => (i + step + this.options.length) % this.options.length);
  }
}

/** Formatting toggles rise into raised caps and fall back to ghosts; the bell morphs as it mutes. */
@Component({
  selector: 'sc-toggle-button-preview',
  imports: [RubyToggleButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      @for (m of marks; track m.label; let i = $index) {
        <button
          rubyToggleButton
          iconOnly
          [icon]="m.icon"
          [aria-label]="m.label"
          [selected]="on()[i]"
        ></button>
      }
    </div>
    <button
      rubyToggleButton
      [icon]="bell"
      [iconOn]="bellOff"
      [selected]="muted()"
      >Mute</button
    >
  `,
  styles:
    ':host { display: grid; justify-items: center; gap: 12px; } .row { display: flex; gap: 6px; }',
})
export class ToggleButtonPreview {
  protected readonly marks = [
    { icon: rubyBold, label: 'Bold' },
    { icon: rubyItalic, label: 'Italic' },
    { icon: rubyUnderline, label: 'Underline' },
  ];
  protected readonly bell = rubyBell;
  protected readonly bellOff = rubyBellOff;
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
  imports: [RubyCopyButton, RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="snippet"
      rubyShape
      rubyLayer="-1"
    >
      <code>npm i &#64;reazndev/ruby-ui</code>
      <button
        rubyCopyButton
        value="npm i @reazndev/ruby-ui"
        aria-label="Copy command"
      ></button>
    </div>
    <button
      rubyCopyButton
      value="https://ruby.dev/r/8f2a"
      >Copy link</button
    >
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 14px;
    }
    .snippet {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 4px 4px 4px 14px;
      border-radius: 14px;
    }
    code {
      font: 500 12px var(--font-mono);
      color: var(--fg-2);
      white-space: nowrap;
    }
  `,
})
export class CopyButtonPreview {}

/** The faint underline darkens to full ink as if hovered, first inline, then on the external link. */
@Component({
  selector: 'sc-link-preview',
  imports: [RubyLink, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p
      >Read the
      <a
        rubyLink
        routerLink="/changelog"
        [style.--link-line]="lit() === 0 ? 'currentColor' : null"
        >changelog</a
      >
      first.</p
    >
    <a
      rubyLink
      external
      href="https://angular.dev"
      [style.--link-line]="lit() === 1 ? 'currentColor' : null"
      >Angular docs</a
    >
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 12px;
      font-size: 14px;
    }
    p {
      margin: 0;
      color: var(--fg-2);
    }
  `,
})
export class LinkPreview {
  protected readonly lit = signal<number | null>(null);

  constructor() {
    previewLoop(
      [null, 0, null, 1].map((i) => () => this.lit.set(i)),
      1500,
    );
  }
}

/** Selected toggles that sit side by side fuse into one raised run and split again. */
@Component({
  selector: 'sc-toolbar-preview',
  imports: [RubyToolbarImports, RubySeparator, RubyToggleButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-toolbar aria-label="Format">
      @for (m of marks; track m.label; let i = $index) {
        <button
          rubyToggleButton
          rubyToolbarItem
          iconOnly
          [icon]="m.icon"
          [aria-label]="m.label"
          [selected]="marked()[i]"
        ></button>
      }
      <ruby-separator orientation="vertical" />
      <ruby-toolbar-group
        type="single"
        [(value)]="align"
        aria-label="Align"
      >
        @for (a of aligns; track a.label) {
          <button
            [rubyToolbarToggle]="a.label"
            iconOnly
            [icon]="a.icon"
            [aria-label]="a.label"
          ></button>
        }
      </ruby-toolbar-group>
    </ruby-toolbar>
  `,
})
export class ToolbarPreview {
  protected readonly marks = [
    { icon: rubyBold, label: 'Bold' },
    { icon: rubyItalic, label: 'Italic' },
    { icon: rubyUnderline, label: 'Underline' },
  ];
  protected readonly aligns = [
    { icon: rubyAlignLeft, label: 'Left' },
    { icon: rubyAlignCenter, label: 'Center' },
    { icon: rubyAlignRight, label: 'Right' },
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

/** Held, the fill sweeps across; let go early and it drains; held to the end, it deletes. */
@Component({
  selector: 'sc-hold-button-preview',
  imports: [RubyHoldButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button
    rubyHoldButton
    [icon]="done() ? check : trash"
    (confirm)="done.set(true)"
    >{{ done() ? 'Deleted' : 'Delete' }}</button
  >`,
})
export class HoldButtonPreview {
  protected readonly trash = rubyTrash2;
  protected readonly check = rubyCheck;
  protected readonly done = signal(false);
}

/** The floating button folds into a circle as the feed scrolls down and unfolds on the way up. */
@Component({
  selector: 'sc-fab-preview',
  imports: [RubyFab],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="feed"
      [class.down]="tucked()"
    >
      @for (w of lines; track $index) {
        <span
          class="line"
          [style.width.%]="w"
        ></span>
      }
    </div>
    <button
      class="fab"
      rubyFab
      [icon]="pencil"
      [tucked]="tucked()"
      >Compose</button
    >
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      overflow: hidden;
    }
    .feed {
      display: grid;
      gap: 12px;
      padding: 22px 24px;
      transition: transform var(--t-morph) var(--ease-io);
    }
    .feed.down {
      transform: translateY(-40px);
    }
    .line {
      height: 8px;
      border-radius: 4px;
      background: var(--fg-3);
      opacity: 0.25;
    }
    :host .fab {
      position: absolute;
      right: 16px;
      bottom: 16px;
    }
  `,
})
export class FabPreview {
  protected readonly pencil = rubyPencil;
  protected readonly lines = [70, 92, 55, 84, 62, 90, 48, 76, 66];
  protected readonly tucked = signal(false);

  constructor() {
    previewLoop([false, true].map((t) => () => this.tucked.set(t)));
  }
}
