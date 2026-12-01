import { ChangeDetectionStrategy, Component, signal, viewChild, viewChildren } from '@angular/core';
import {
  RuButton,
  RuIcon,
  RuIconButton,
  RuInView,
  RuLayer,
  RuMenu,
  RuMenuItem,
  RuMenuTrigger,
  RuShape,
  RuSplitButton,
  RuToastCard,
  RuToastStatus,
  RuTooltipTrigger,
  ruBold,
  ruChevronDown,
  ruCopy,
  ruFolder,
  ruItalic,
  ruLink,
  ruPencil,
  ruTrash2,
} from '@reazndev/ruby-ui';
import { InStage } from '../in-stage';
import { previewLoop } from '../preview';

/** The Actions menu grows out of its button, then closes. */
@Component({
  selector: 'sc-menu-preview',
  imports: [RuButton, RuMenu, RuMenuItem, RuMenuTrigger, RuIcon, InStage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button ruButton scInStage [iconEnd]="chevron" [ruMenuTrigger]="menu">Actions</button>
    <ng-template #menu>
      <ru-menu>
        <button ruMenuItem><ru-icon [icon]="pencil" />Rename</button>
        <button ruMenuItem><ru-icon [icon]="copy" />Duplicate</button>
        <button ruMenuItem><ru-icon [icon]="folder" />Move to</button>
        <button ruMenuItem><ru-icon [icon]="trash" />Delete</button>
      </ru-menu>
    </ng-template>
  `,
  styles: ':host { align-self: start; margin-top: 12px; }',
})
export class MenuPreview {
  protected readonly chevron = ruChevronDown;
  protected readonly pencil = ruPencil;
  protected readonly copy = ruCopy;
  protected readonly folder = ruFolder;
  protected readonly trash = ruTrash2;
  private readonly trigger = viewChild.required(InStage);

  constructor() {
    previewLoop([() => this.trigger().hide(), () => this.trigger().show()]);
  }
}

/** The tooltip glides from button to button along a toolbar. */
@Component({
  selector: 'sc-tooltip-preview',
  imports: [RuIconButton, RuTooltipTrigger, RuShape, RuLayer, InStage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tray" ruShape ruLayer="-2">
      @for (t of tools; track t.label) {
        <button ruIconButton scInStage [icon]="t.icon" [aria-label]="t.label" [ruTooltip]="t.label" ruTooltipPlacement="bottom"></button>
      }
    </div>
  `,
  styles: ':host { align-self: start; margin-top: 28px; } .tray { display: flex; gap: 2px; padding: 4px; border-radius: var(--r); }',
})
export class TooltipPreview {
  protected readonly tools = [
    { label: 'Bold', icon: ruBold },
    { label: 'Italic', icon: ruItalic },
    { label: 'Link', icon: ruLink },
  ];
  private readonly triggers = viewChildren(InStage);

  constructor() {
    const point = (i: number | null) => () => {
      this.triggers().forEach((t, j) => (j === i ? t.show() : t.hide()));
      return 1400;
    };
    previewLoop([point(null), point(0), point(1), point(2)]);
  }
}

/** Toasts arrive one at a time: success, failure, a quiet note. */
@Component({
  selector: 'sc-toast-preview',
  imports: [RuToastCard, RuInView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (t of shown(); track t.key) {
      <ru-toast-card ruInView [status]="t.status" [heading]="t.heading" [body]="t.body" />
    }
  `,
  styles: ':host { width: min(100%, 300px); }',
})
export class ToastPreview {
  private readonly toasts: { status: RuToastStatus; heading: string; body: string }[] = [
    { status: 'success', heading: 'Deployed', body: 'main is live on production' },
    { status: 'danger', heading: 'Build failed', body: '2 errors in app.ts' },
    { status: 'neutral', heading: 'Invite sent', body: 'mia@ruby.dev can join now' },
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
  imports: [RuSplitButton, RuMenu, RuMenuItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-split-button [menu]="menu" menuLabel="More deploy options">{{ action() }}</ru-split-button>
    <ng-template #menu>
      <ru-menu>
        @for (a of actions; track a) {
          <button ruMenuItem>{{ a }}</button>
        }
      </ru-menu>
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
