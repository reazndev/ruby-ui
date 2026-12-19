import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { previewLoop } from '@showcase/browse/preview';

/** Two settings flip in turn. */
@Component({
  selector: 'sc-switch-preview',
  imports: [RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-switch [(checked)]="deploy">Auto-deploy</ruby-switch>
    <ruby-switch [(checked)]="comments">Comments</ruby-switch>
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
