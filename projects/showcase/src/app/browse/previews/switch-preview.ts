import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuSwitch } from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';

/** Two settings flip in turn. */
@Component({
  selector: 'sc-switch-preview',
  imports: [RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-switch [checked]="deploy()">Auto-deploy</ru-switch>
    <ru-switch [checked]="comments()">Comments</ru-switch>
  `,
  styles: ':host { display: grid; gap: 14px; }',
})
export class SwitchPreview {
  protected readonly deploy = signal(true);
  protected readonly comments = signal(false);

  constructor() {
    previewLoop([
      () => this.deploy.set(true),
      () => this.comments.set(true),
      () => this.deploy.set(false),
      () => this.comments.set(false),
    ]);
  }
}
