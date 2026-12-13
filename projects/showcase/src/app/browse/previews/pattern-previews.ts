import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySettingsImports, RubyAppearanceSettings, RubySaveBar } from '@reazndev/ruby-ui/patterns';
import { ScAuthForm, ScAuthStep } from '../../pages/blocks/auth-form';
import { ScOnboardingChecklist, ScOnboardingStep } from '../../pages/blocks/onboarding-checklist';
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

const STEPS: ScOnboardingStep[] = [
  { id: 'project', title: 'Create a project', description: 'A home for the team’s issues.', action: 'Create project', done: true },
  { id: 'invite', title: 'Invite your team', description: 'Work moves faster together.', action: 'Invite people', done: false },
  { id: 'github', title: 'Connect GitHub', description: 'Link pull requests to issues.', action: 'Connect', done: false },
  { id: 'issue', title: 'Write your first issue', description: 'Press C anywhere to start one.', action: 'New issue', done: false },
];

/** Steps finish one by one: the mark pops, the ring fills and the next step comes up. */
@Component({
  selector: 'sc-onboarding-preview',
  imports: [ScOnboardingChecklist],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-onboarding-checklist [steps]="steps()" (start)="complete($event)" />`,
  styles: ':host { align-self: center; }',
})
export class OnboardingPreview {
  protected readonly steps = signal(STEPS);

  constructor() {
    fitWidth(360, 0.66);
    previewLoop([1, 2, 3, 4].map((n) => () => this.steps.set(STEPS.map((step, i) => ({ ...step, done: i < n })))));
  }

  protected complete(selected: ScOnboardingStep): void {
    this.steps.update((steps) => steps.map((step) => step === selected ? { ...step, done: true } : step));
  }
}

@Component({
  selector: 'sc-auth-preview',
  imports: [ScAuthForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-form surface="bare" [(step)]="step" (requestCode)="step.set('code')" (verify)="step.set('details')" />
  `,
})
export class AuthPreview {
  protected readonly step = signal<ScAuthStep>('details');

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
