import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuButton, RuLayer, RuShape, ruArrowRight, ruPlus, ruTrash2, ruUpload } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-button-page',
  imports: [SC_KIT, RuButton, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Button" lede="The call to action wears the pillow cap; the regular button is a quiet fill that stays out of its way.">
      <sc-section title="Variants">
        <button ruButton variant="primary" [icon]="plus">New</button>
        <button ruButton>Cancel</button>
        <button ruButton variant="ghost">Skip</button>
        <button ruButton variant="danger" [icon]="trash">Delete</button>
      </sc-section>

      <sc-section title="On a raised card">
        <div class="card" ruShape ruLayer="1">
          <button ruButton>Cancel</button>
          <button ruButton variant="primary">Save changes</button>
        </div>
      </sc-section>

      <sc-section title="Sizes">
        <button ruButton variant="primary" size="sm">Small</button>
        <button ruButton variant="primary">Medium</button>
        <button ruButton variant="primary" size="lg">Large</button>
        <button ruButton size="sm">Small</button>
        <button ruButton>Medium</button>
        <button ruButton size="lg">Large</button>
      </sc-section>

      <sc-section title="Icons">
        <button ruButton variant="primary" [icon]="upload">Upload</button>
        <button ruButton [iconEnd]="arrow">Continue</button>
        <a ruButton variant="ghost" href="#" [iconEnd]="arrow" (click)="$event.preventDefault()">Docs</a>
      </sc-section>

      <sc-section title="Loading">
        <button ruButton variant="primary" [loading]="loading()" (click)="load()">Publish</button>
        <button ruButton [loading]="loading()" (click)="load()">Save changes</button>
        <button ruButton variant="danger" size="sm" [loading]="loading()" (click)="load()">Remove</button>
      </sc-section>

      <sc-section title="Disabled">
        <button ruButton variant="primary" disabled>New</button>
        <button ruButton disabled>Cancel</button>
        <button ruButton variant="ghost" disabled>Skip</button>
        <button ruButton variant="danger" disabled="soft">Delete</button>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .card { display: flex; gap: 10px; padding: 20px; border-radius: var(--r-card); }
  `,
})
export class ActButtonPage {
  protected readonly plus = ruPlus;
  protected readonly trash = ruTrash2;
  protected readonly upload = ruUpload;
  protected readonly arrow = ruArrowRight;
  protected readonly loading = signal(false);

  protected load(): void {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1800);
  }
}
