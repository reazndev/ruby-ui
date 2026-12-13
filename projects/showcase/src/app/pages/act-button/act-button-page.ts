import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { rubyArrowRight, rubyTrash2, rubyUpload } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-button-page',
  imports: [SC_KIT, RubyButton, RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Button" lede="Use a button to run an action, submit a form or open a dialog.">
      <sc-section>
        <button rubyButton variant="primary">Save</button>
        <button rubyButton variant="secondary">Cancel</button>
        <button rubyButton variant="ghost">Skip</button>
        <button rubyButton variant="danger" [icon]="trash">Delete</button>
      </sc-section>

      <sc-section title="Buttons on different surfaces">
        <div class="surfaces">
          <div class="surface" rubyShape rubyLayer="0">
            <span class="tag">Ground (0)</span>
            <div class="row">
              <button rubyButton>Cancel</button>
              <button rubyButton variant="primary">Save</button>
            </div>
          </div>
          <div class="surface" rubyShape rubyLayer="-1">
            <span class="tag">Card (−1)</span>
            <div class="row">
              <button rubyButton>Cancel</button>
              <button rubyButton variant="primary">Save</button>
            </div>
          </div>
          <div class="surface" rubyShape rubyLayer="-2">
            <span class="tag">Well (−2)</span>
            <div class="row">
              <button rubyButton>Cancel</button>
              <button rubyButton variant="primary">Save</button>
            </div>
          </div>
          <div class="surface" rubyShape rubyLayer="1">
            <span class="tag">Dialog (+1)</span>
            <div class="row">
              <button rubyButton>Cancel</button>
              <button rubyButton variant="primary">Save</button>
            </div>
          </div>
        </div>
      </sc-section>

      <sc-section title="Sizes">
        <button rubyButton variant="primary" size="sm">Small</button>
        <button rubyButton variant="primary">Medium</button>
        <button rubyButton variant="primary" size="lg">Large</button>
        <button rubyButton size="sm">Small</button>
        <button rubyButton>Medium</button>
        <button rubyButton size="lg">Large</button>
      </sc-section>

      <sc-section title="Icons">
        <button rubyButton variant="primary" [icon]="upload">Upload</button>
        <button rubyButton [iconEnd]="arrow">Continue</button>
        <a rubyButton variant="ghost" href="#" [iconEnd]="arrow" (click)="$event.preventDefault()">Docs</a>
      </sc-section>

      <sc-section title="Loading" description="Click any button to see how the loading state blocks a second submission.">
        <button rubyButton variant="primary" [loading]="loading()" (click)="load()">Publish</button>
        <button rubyButton [loading]="loading()" (click)="load()">Save changes</button>
        <button rubyButton variant="danger" size="sm" [loading]="loading()" (click)="load()">Remove</button>
      </sc-section>

      <sc-section title="Disabled">
        <button rubyButton variant="primary" disabled>New</button>
        <button rubyButton disabled>Cancel</button>
        <button rubyButton variant="ghost" disabled>Skip</button>
        <button rubyButton variant="danger" disabled="soft">Delete</button>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .surfaces { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; width: 100%; }
    .surface { display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: var(--r-card); }
    .tag { font-size: 12px; font-weight: 500; color: var(--fg-3); }
    .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  `,
})
export class ActButtonPage {
  protected readonly trash = rubyTrash2;
  protected readonly upload = rubyUpload;
  protected readonly arrow = rubyArrowRight;
  protected readonly loading = signal(false);

  protected load(): void {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1800);
  }
}
