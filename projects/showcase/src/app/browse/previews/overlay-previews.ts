import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton, RubyIconButton, RubySplitButton } from '@reazndev/ruby-ui/actions';
import { RubyInView } from '@reazndev/ruby-ui/effects';
import { RubyToastCard, type RubyToastStatus } from '@reazndev/ruby-ui/feedback';
import {
  rubyBold,
  rubyChevronDown,
  rubyCopy,
  rubyFolder,
  RubyIcon,
  rubyItalic,
  rubyLink,
  rubyPencil,
  rubyTrash2,
} from '@reazndev/ruby-ui/icons';
import {
  RubyMenu,
  RubyMenuItem,
  RubyMenuTrigger,
  RubyTooltipTrigger,
} from '@reazndev/ruby-ui/overlays';
import { previewLoop } from '@showcase/browse/preview';
import { GUEST } from '@showcase/pages/demo-people';

/** The Actions menu grows out of its button, then closes. */
@Component({
  selector: 'sc-menu-preview',
  imports: [RubyButton, RubyMenu, RubyMenuItem, RubyMenuTrigger, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      rubyButton
      [iconEnd]="chevron"
      [rubyMenuTrigger]="menu"
      >Actions</button
    >
    <ng-template #menu>
      <ruby-menu>
        <button rubyMenuItem><ruby-icon [icon]="pencil" />Rename</button>
        <button rubyMenuItem><ruby-icon [icon]="copy" />Duplicate</button>
        <button rubyMenuItem><ruby-icon [icon]="folder" />Move to</button>
        <button rubyMenuItem><ruby-icon [icon]="trash" />Delete</button>
      </ruby-menu>
    </ng-template>
  `,
})
export class MenuPreview {
  protected readonly chevron = rubyChevronDown;
  protected readonly pencil = rubyPencil;
  protected readonly copy = rubyCopy;
  protected readonly folder = rubyFolder;
  protected readonly trash = rubyTrash2;
}

/** The tooltip glides from button to button along a toolbar. */
@Component({
  selector: 'sc-tooltip-preview',
  imports: [RubyIconButton, RubyTooltipTrigger, RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="tray"
      rubyShape
      rubyLayer="-1"
    >
      @for (t of tools; track t.label) {
        <button
          rubyIconButton
          [icon]="t.icon"
          [aria-label]="t.label"
          [rubyTooltip]="t.label"
          rubyTooltipPlacement="bottom"
        ></button>
      }
    </div>
  `,
  styles: '.tray { display: flex; gap: 2px; padding: 4px; border-radius: var(--r); }',
})
export class TooltipPreview {
  protected readonly tools = [
    { label: 'Bold', icon: rubyBold },
    { label: 'Italic', icon: rubyItalic },
    { label: 'Link', icon: rubyLink },
  ];
}

/** Toasts arrive one at a time: success, failure, a quiet note. */
@Component({
  selector: 'sc-toast-preview',
  imports: [RubyToastCard, RubyInView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (t of shown(); track t.key) {
      <ruby-toast-card
        rubyInView
        [status]="t.status"
        [heading]="t.heading"
      />
    }
  `,
  styles: ':host { width: min(100%, 300px); }',
})
export class ToastPreview {
  private readonly toasts: Array<{ status: RubyToastStatus; heading: string }> = [
    { status: 'success', heading: 'Deployed to production' },
    { status: 'danger', heading: 'Build failed with 2 errors' },
    { status: 'neutral', heading: `Invite sent to ${GUEST.email}` },
  ];
  protected readonly shown = signal([{ ...this.toasts[0], key: 0 }]);

  constructor() {
    let key = 0;
    previewLoop(this.toasts.map((t) => () => this.shown.set([{ ...t, key: ++key }])));
  }
}

/** The split button's action changes; its seam and menu half stay put. */
@Component({
  selector: 'sc-split-button-preview',
  imports: [RubySplitButton, RubyMenu, RubyMenuItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-split-button
      [menu]="menu"
      menuLabel="More deploy options"
      >{{ action() }}</ruby-split-button
    >
    <ng-template #menu>
      <ruby-menu>
        @for (a of actions; track a) {
          <button
            rubyMenuItem
            (click)="action.set(a)"
            >{{ a }}</button
          >
        }
      </ruby-menu>
    </ng-template>
  `,
})
export class SplitButtonPreview {
  protected readonly actions = ['Deploy', 'Deploy to staging', 'Roll back'];
  protected readonly action = signal(this.actions[0]);

  constructor() {
    previewLoop(this.actions.map((a) => () => this.action.set(a)));
  }
}
