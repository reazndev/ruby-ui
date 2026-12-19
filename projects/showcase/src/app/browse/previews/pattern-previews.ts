import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubyAppearanceSettings,
  RubySaveBar,
  RubySettingsImports,
} from '@reazndev/ruby-ui/patterns';
import { previewLoop } from '@showcase/browse/preview';
import { ScAuthForm, type ScAuthStep } from '@showcase/pages/blocks/auth-form';

import { fitWidth } from './fit';
import { MUTED } from './muted';

/** Rows of switches flip on their shared card. */
@Component({
  selector: 'sc-settings-preview',
  imports: [RubySettingsImports, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-settings-section heading="Notifications">
      <ruby-settings-row
        label="Email"
        description="A daily digest."
      >
        <ruby-switch [(checked)]="email" />
      </ruby-settings-row>
      <ruby-settings-row
        label="Desktop"
        description="Mentions only."
      >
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
        <ruby-switch
          aria-label="Daily digest"
          [(checked)]="digest"
        />
      </ruby-settings-row>
    </ruby-settings-section>
    <ruby-save-bar
      [dirty]="digest() !== saved()"
      (save)="saved.set(digest())"
      (discard)="digest.set(saved())"
    />
  `,
  styles:
    ':host { display: grid; align-content: start; gap: 12px; width: min(100%, 320px); min-height: 150px; zoom: 0.82; }',
})
export class SaveBarPreview {
  protected readonly digest = signal(false);
  protected readonly saved = signal(false);
}

@Component({
  selector: 'sc-auth-preview',
  imports: [ScAuthForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-form
      surface="bare"
      [(step)]="step"
      (requestCode)="step.set('code')"
      (verify)="step.set('details')"
    />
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
