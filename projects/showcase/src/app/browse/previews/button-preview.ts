import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { rubyCheck, rubyPlus } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'sc-deploy-button',
  imports: [RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      rubyButton
      variant="primary"
      (click)="deploy()"
      [icon]="done() ? check : plus"
      [loading]="loading()"
    >
      {{ done() ? 'Deployed' : 'Deploy' }}
    </button>
  `,
})
export class DeployButton {
  protected readonly plus = rubyPlus;
  protected readonly check = rubyCheck;
  protected readonly loading = signal(false);
  protected readonly done = signal(false);

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected deploy(): void {
    this.cancel();
    this.loading.set(true);
    this.timer = setTimeout(() => {
      this.loading.set(false);
      this.done.set(true);
    }, 1000);
  }

  cancel(): void {
    clearTimeout(this.timer);
    this.loading.set(false);
    this.done.set(false);
  }
}

@Component({
  selector: 'sc-button-preview',
  imports: [RubyButton, DeployButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      rubyButton
      (click)="deploy.cancel()"
      >Cancel</button
    >
    <sc-deploy-button #deploy />
  `,
  styles: ':host { display: flex; gap: 8px; }',
})
export class ButtonPreview {}
