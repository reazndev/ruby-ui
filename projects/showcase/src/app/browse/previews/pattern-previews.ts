import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RubyAuthFormImports,
  RubyMenuImports,
  RubyPageHeaderImports,
  RubySettingsImports,
  RubyAppearanceSettings,
  RubyAuthStep,
  RubyButton,
  RubyContentSwap,
  RubyIcon,
  RubyOnboardingChecklist,
  RubyOnboardingStep,
  RubySaveBar,
  RubyStateView,
  RubySwitch,
  rubyCopy,
  rubyDownload,
  rubyPlus,
} from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';
import { fitWidth } from './fit';
import { MUTED } from './muted';

/** Rows of switches flip on their shared card. */
@Component({
  selector: 'sc-settings-preview',
  imports: [RubySettingsImports, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-settings-section heading="Notifications">
      <ruby-settings-row label="Email" description="A daily digest.">
        <ruby-switch [(checked)]="email" />
      </ruby-settings-row>
      <ruby-settings-row label="Desktop" description="Mentions only.">
        <ruby-switch [(checked)]="desktop" />
      </ruby-settings-row>
    </ruby-settings-section>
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
  imports: [RubyPageHeaderImports, RubyMenuImports, RubyButton, RubyIcon, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #more>
      <ruby-menu>
        <button rubyMenuItem><ruby-icon [icon]="copy" />Copy link</button>
        <button rubyMenuItem><ruby-icon [icon]="download" />Export</button>
      </ruby-menu>
    </ng-template>
    <ruby-content-swap [key]="index()">
      <ruby-page-header [heading]="page().heading" [description]="page().description" [menu]="more">
        <button rubyButton variant="primary" rubyPageAction [icon]="plus">{{ page().action }}</button>
      </ruby-page-header>
    </ruby-content-swap>
  `,
  styles: 'ruby-page-header { width: 300px; }',
})
export class PageHeaderPreview {
  protected readonly plus = rubyPlus;
  protected readonly copy = rubyCopy;
  protected readonly download = rubyDownload;
  protected readonly index = signal(0);
  protected readonly page = computed(() => HEADERS[this.index()]);

  constructor() {
    fitWidth(300, 0.85);
    previewLoop(HEADERS.map((_, i) => () => this.index.set(i)));
  }
}

/** Save and discard only affect this preview. */
@Component({
  selector: 'sc-save-bar-preview',
  imports: [RubySettingsImports, RubySwitch, RubySaveBar],
  providers: MUTED,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-settings-section heading="Workspace">
      <ruby-settings-row label="Daily digest">
        <ruby-switch aria-label="Daily digest" [(checked)]="digest" />
      </ruby-settings-row>
    </ruby-settings-section>
    <ruby-save-bar [dirty]="digest() !== saved()" (save)="saved.set(digest())" (discard)="digest.set(saved())" />
  `,
  styles: ':host { display: grid; align-content: start; gap: 12px; width: min(100%, 320px); min-height: 150px; zoom: 0.82; }',
})
export class SaveBarPreview {
  protected readonly digest = signal(false);
  protected readonly saved = signal(false);
}

const EMPTY = [
  { heading: 'No issues yet', action: 'New issue', icon: rubyPlus },
  { heading: 'Nothing archived', action: '', icon: null },
  { heading: 'No issues match', action: 'Clear filters', icon: null },
];

/** One quiet line and one action, for each kind of empty panel. */
@Component({
  selector: 'sc-empty-state-preview',
  imports: [RubyStateView, RubyButton, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-content-swap axis="y" [key]="index()">
      <ruby-state-view [heading]="state().heading">
        @if (state().action) {
          <button rubyButton size="sm" [icon]="state().icon">{{ state().action }}</button>
        }
      </ruby-state-view>
    </ruby-content-swap>
  `,
  styles: ':host { width: min(100%, 260px); } ruby-content-swap { display: grid; }',
})
export class EmptyStatePreview {
  protected readonly index = signal(0);
  protected readonly state = computed(() => EMPTY[this.index()]);

  constructor() {
    previewLoop(EMPTY.map((_, i) => () => this.index.set(i)));
  }
}

const STEPS: RubyOnboardingStep[] = [
  { id: 'project', title: 'Create a project', description: 'A home for the team’s issues.', action: 'Create project', done: true },
  { id: 'invite', title: 'Invite your team', description: 'Work moves faster together.', action: 'Invite people', done: false },
  { id: 'github', title: 'Connect GitHub', description: 'Link pull requests to issues.', action: 'Connect', done: false },
  { id: 'issue', title: 'Write your first issue', description: 'Press C anywhere to start one.', action: 'New issue', done: false },
];

/** Steps finish one by one: the mark pops, the ring fills and the next step comes up. */
@Component({
  selector: 'sc-onboarding-preview',
  imports: [RubyOnboardingChecklist],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-onboarding-checklist [steps]="steps()" (start)="complete($event)" />`,
  styles: ':host { align-self: center; }',
})
export class OnboardingPreview {
  protected readonly steps = signal(STEPS);

  constructor() {
    fitWidth(360, 0.66);
    previewLoop([1, 2, 3, 4].map((n) => () => this.steps.set(STEPS.map((step, i) => ({ ...step, done: i < n })))));
  }

  protected complete(selected: RubyOnboardingStep): void {
    this.steps.update((steps) => steps.map((step) => step === selected ? { ...step, done: true } : step));
  }
}

@Component({
  selector: 'sc-auth-preview',
  imports: [RubyAuthFormImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-auth-form surface="bare" [(step)]="step" (requestCode)="step.set('code')" (verify)="step.set('details')" />
  `,
})
export class AuthPreview {
  protected readonly step = signal<RubyAuthStep>('details');

  constructor() {
    fitWidth(340, 0.64);
  }
}

/**
 * A miniature of the theme and speed panel, standing still: its controls change the whole app,
 * so a preview must never press them.
 */
@Component({
  selector: 'sc-appearance-preview',
  imports: [RubyAppearanceSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-appearance-settings />`,
  styles: ':host { align-self: center; }',
})
export class AppearancePreview {
  constructor() {
    fitWidth(500, 0.5);
  }
}
