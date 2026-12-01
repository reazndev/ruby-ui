import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RU_AUTH_FORM,
  RU_MENU,
  RU_PAGE_HEADER,
  RU_SETTINGS,
  RuAppearanceSettings,
  RuAuthStep,
  RuAuthSurface,
  RuButton,
  RuContentSwap,
  RuDotIcon,
  RuIcon,
  RuOnboardingChecklist,
  RuOnboardingStep,
  RuSaveBar,
  RuStateView,
  RuSwitch,
  ruArrowLeft,
  ruCopy,
  ruDownload,
  ruPlus,
  ruRotateCw,
} from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';
import { fitWidth } from './fit';
import { MUTED } from './muted';

/** Rows of switches flip on their shared raised card. */
@Component({
  selector: 'sc-settings-preview',
  imports: [RU_SETTINGS, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-settings-section heading="Notifications">
      <ru-settings-row label="Email" description="A daily digest.">
        <ru-switch [checked]="email()" />
      </ru-settings-row>
      <ru-settings-row label="Desktop" description="Mentions only.">
        <ru-switch [checked]="desktop()" />
      </ru-settings-row>
    </ru-settings-section>
  `,
  styles: ':host { width: min(100%, 300px); zoom: 0.82; }',
})
export class SettingsPreview {
  protected readonly email = signal(true);
  protected readonly desktop = signal(false);

  constructor() {
    previewLoop([
      () => {
        this.email.set(true);
        this.desktop.set(false);
      },
      () => this.desktop.set(true),
      () => this.email.set(false),
      () => this.desktop.set(false),
    ]);
  }
}

const HEADERS = [
  { heading: 'Issues', description: 'Assigned to the team this cycle.', action: 'New issue' },
  { heading: 'Projects', description: 'Everything shipping this quarter.', action: 'New project' },
  { heading: 'Cycles', description: 'Two weeks at a time.', action: 'New cycle' },
];

/** The header swaps pages; its one primary action and the overflow button stay in place. */
@Component({
  selector: 'sc-page-header-preview',
  imports: [RU_PAGE_HEADER, RU_MENU, RuButton, RuIcon, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #more>
      <ru-menu>
        <button ruMenuItem><ru-icon [icon]="copy" />Copy link</button>
        <button ruMenuItem><ru-icon [icon]="download" />Export</button>
      </ru-menu>
    </ng-template>
    <ru-content-swap [key]="index()">
      <ru-page-header [heading]="page().heading" [description]="page().description" [menu]="more">
        <button ruButton variant="primary" ruPageAction [icon]="plus">{{ page().action }}</button>
      </ru-page-header>
    </ru-content-swap>
  `,
  styles: 'ru-page-header { width: 300px; }',
})
export class PageHeaderPreview {
  protected readonly plus = ruPlus;
  protected readonly copy = ruCopy;
  protected readonly download = ruDownload;
  protected readonly index = signal(0);
  protected readonly page = computed(() => HEADERS[this.index()]);

  constructor() {
    fitWidth(300, 0.85);
    previewLoop(HEADERS.map((_, i) => () => this.index.set(i)));
  }
}

/** A setting changes, the save bar rises, saves, and sinks away. */
@Component({
  selector: 'sc-save-bar-preview',
  imports: [RU_SETTINGS, RuSwitch, RuSaveBar],
  providers: MUTED,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-settings-section heading="Workspace">
      <ru-settings-row label="Daily digest">
        <ru-switch aria-label="Daily digest" [checked]="digest()" />
      </ru-settings-row>
    </ru-settings-section>
    <ru-save-bar [dirty]="dirty()" [saving]="saving()" />
  `,
  styles: ':host { display: grid; align-content: start; gap: 12px; width: min(100%, 320px); min-height: 150px; zoom: 0.82; }',
})
export class SaveBarPreview {
  protected readonly digest = signal(false);
  protected readonly dirty = signal(false);
  protected readonly saving = signal(false);

  constructor() {
    previewLoop([
      () => {
        this.saving.set(false);
        this.dirty.set(false);
      },
      () => {
        this.digest.set(!this.digest());
        this.dirty.set(true);
        return 2600;
      },
      () => {
        this.saving.set(true);
        return 1100;
      },
    ]);
  }
}

const EMPTY = [
  { heading: 'No issues yet', action: 'New issue', icon: ruPlus },
  { heading: 'Nothing archived', action: '', icon: null },
  { heading: 'No issues match', action: 'Clear filters', icon: null },
];

/** One quiet line and one action, for each kind of empty panel. */
@Component({
  selector: 'sc-empty-state-preview',
  imports: [RuStateView, RuButton, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-content-swap axis="y" [key]="index()">
      <ru-state-view [heading]="state().heading">
        @if (state().action) {
          <button ruButton size="sm" [icon]="state().icon">{{ state().action }}</button>
        }
      </ru-state-view>
    </ru-content-swap>
  `,
  styles: ':host { width: min(100%, 260px); } ru-content-swap { display: grid; }',
})
export class EmptyStatePreview {
  protected readonly index = signal(0);
  protected readonly state = computed(() => EMPTY[this.index()]);

  constructor() {
    previewLoop(EMPTY.map((_, i) => () => this.index.set(i)));
  }
}

/** Retry spins, the line says it is trying, and the load fails again. */
@Component({
  selector: 'sc-error-state-preview',
  imports: [RuStateView, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-state-view [heading]="busy() ? 'Trying again' : 'Couldn’t load issues'">
      <button ruButton size="sm" [icon]="retry" [loading]="busy()">Retry</button>
    </ru-state-view>
  `,
  styles: ':host { width: min(100%, 260px); }',
})
export class ErrorStatePreview {
  protected readonly retry = ruRotateCw;
  protected readonly busy = signal(false);

  constructor() {
    previewLoop([() => this.busy.set(false), () => {
      this.busy.set(true);
      return 1600;
    }]);
  }
}

/** A miniature of the whole 404 page: it is a page, not something that moves. */
@Component({
  selector: 'sc-not-found-preview',
  imports: [RuStateView, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-state-view code="404" heading="This page doesn’t exist">
      <button ruButton [icon]="back">Go home</button>
    </ru-state-view>
  `,
  styles: ':host { align-self: center; }',
})
export class NotFoundPreview {
  protected readonly back = ruArrowLeft;

  constructor() {
    fitWidth(420, 0.6);
  }
}

const STEPS: RuOnboardingStep[] = [
  { id: 'project', title: 'Create a project', description: 'A home for the team’s issues.', action: 'Create project', done: true },
  { id: 'invite', title: 'Invite your team', description: 'Work moves faster together.', action: 'Invite people', done: false },
  { id: 'github', title: 'Connect GitHub', description: 'Link pull requests to issues.', action: 'Connect', done: false },
  { id: 'issue', title: 'Write your first issue', description: 'Press C anywhere to start one.', action: 'New issue', done: false },
];

/** Steps finish one by one: the mark pops, the ring fills and the next step comes up. */
@Component({
  selector: 'sc-onboarding-preview',
  imports: [RuOnboardingChecklist],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-onboarding-checklist [steps]="steps()" />`,
  styles: ':host { align-self: center; }',
})
export class OnboardingPreview {
  private readonly done = signal(1);
  protected readonly steps = computed(() => STEPS.map((s, i) => ({ ...s, done: i < this.done() })));

  constructor() {
    fitWidth(360, 0.66);
    previewLoop([1, 2, 3, 4].map((n) => () => this.done.set(n)));
  }
}

/** The form sends a code and slides to the next step, then shows on a raised card and in a well. */
@Component({
  selector: 'sc-auth-preview',
  imports: [RU_AUTH_FORM, RuDotIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-auth-form [surface]="surface()" [step]="step()" [pending]="pending()">
      <ru-dot-icon ruAuthBrand name="heart" [dot]="3" />
    </ru-auth-form>
  `,
  styles: ':host { align-self: center; }',
})
export class AuthPreview {
  protected readonly surface = signal<RuAuthSurface>('bare');
  protected readonly step = signal<RuAuthStep>('details');
  protected readonly pending = signal(false);

  constructor() {
    fitWidth(340, 0.64);
    const show = (surface: RuAuthSurface, step: RuAuthStep, pending = false) => () => {
      this.surface.set(surface);
      this.step.set(step);
      this.pending.set(pending);
    };
    previewLoop([show('bare', 'details'), show('bare', 'details', true), show('bare', 'code'), show('raised', 'details'), show('lowered', 'details')]);
  }
}

/**
 * A miniature of the theme and speed panel, standing still: its controls change the whole app,
 * so a preview must never press them.
 */
@Component({
  selector: 'sc-appearance-preview',
  imports: [RuAppearanceSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-appearance-settings />`,
  styles: ':host { align-self: center; }',
})
export class AppearancePreview {
  constructor() {
    fitWidth(500, 0.5);
  }
}
