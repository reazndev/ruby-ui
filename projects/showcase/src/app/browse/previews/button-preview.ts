import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuButton, ruCheck, ruPlus } from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';

/** A primary button deploys: rest, loading, done; a quiet button sits beside it. */
@Component({
  selector: 'sc-button-preview',
  imports: [RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button ruButton>Cancel</button>
    <button ruButton variant="primary" [icon]="done() ? check : plus" [loading]="loading()">{{ done() ? 'Deployed' : 'Deploy' }}</button>
  `,
  styles: ':host { display: flex; gap: 8px; }',
})
export class ButtonPreview {
  protected readonly plus = ruPlus;
  protected readonly check = ruCheck;
  protected readonly loading = signal(false);
  protected readonly done = signal(false);

  constructor() {
    previewLoop([
      () => this.done.set(false),
      () => this.loading.set(true),
      () => {
        this.loading.set(false);
        this.done.set(true);
      },
    ]);
  }
}
