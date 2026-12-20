import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton, type RubyButtonSize, type RubyButtonVariant } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { rubyArrowRight, rubyTrash2, rubyUpload } from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-act-button-page',
  imports: [SC_KIT, RubyButton, RubyShape, RubyLayer, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Button"
      lede="Use a button to run an action, submit a form or open a dialog."
    >
      <sc-section>
        <button
          rubyButton
          variant="primary"
          >Save</button
        >
        <button
          rubyButton
          variant="secondary"
          >Cancel</button
        >
        <button
          rubyButton
          variant="ghost"
          >Skip</button
        >
        <button
          rubyButton
          variant="danger"
          [icon]="trash"
          >Delete</button
        >
      </sc-section>

      <sc-section title="Buttons on different surfaces">
        <ng-container *rubyLazy>
          <div class="surfaces">
            <div
              class="surface"
              rubyShape
              rubyLayer="0"
            >
              <span class="tag">Ground (0)</span>
              <div class="row">
                <button rubyButton>Cancel</button>
                <button
                  rubyButton
                  variant="primary"
                  >Save</button
                >
              </div>
            </div>
            <div
              class="surface"
              rubyShape
              rubyLayer="-1"
            >
              <span class="tag">Card (−1)</span>
              <div class="row">
                <button rubyButton>Cancel</button>
                <button
                  rubyButton
                  variant="primary"
                  >Save</button
                >
              </div>
            </div>
            <div
              class="surface"
              rubyShape
              rubyLayer="-2"
            >
              <span class="tag">Well (−2)</span>
              <div class="row">
                <button rubyButton>Cancel</button>
                <button
                  rubyButton
                  variant="primary"
                  >Save</button
                >
              </div>
            </div>
            <div
              class="surface"
              rubyShape
              rubyLayer="1"
            >
              <span class="tag">Dialog (+1)</span>
              <div class="row">
                <button rubyButton>Cancel</button>
                <button
                  rubyButton
                  variant="primary"
                  >Save</button
                >
              </div>
            </div>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Sizes">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="primary"
            size="sm"
            >Small</button
          >
          <button
            rubyButton
            variant="primary"
            >Medium</button
          >
          <button
            rubyButton
            variant="primary"
            size="lg"
            >Large</button
          >
          <button
            rubyButton
            size="sm"
            >Small</button
          >
          <button rubyButton>Medium</button>
          <button
            rubyButton
            size="lg"
            >Large</button
          >
        </ng-container>
      </sc-section>

      <sc-section title="Icons">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="primary"
            [icon]="upload"
            >Upload</button
          >
          <button
            rubyButton
            [iconEnd]="arrow"
            >Continue</button
          >
          <a
            rubyButton
            variant="ghost"
            href="#"
            [iconEnd]="arrow"
            (click)="$event.preventDefault()"
            >Docs</a
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Loading"
        description="Click any button to see how the loading state blocks a second submission."
      >
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="primary"
            [loading]="loading()"
            (click)="load()"
            >Publish</button
          >
          <button
            rubyButton
            [loading]="loading()"
            (click)="load()"
            >Save changes</button
          >
          <button
            rubyButton
            variant="danger"
            size="sm"
            [loading]="loading()"
            (click)="load()"
            >Remove</button
          >
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="primary"
            disabled
            >New</button
          >
          <button
            rubyButton
            disabled
            >Cancel</button
          >
          <button
            rubyButton
            variant="ghost"
            disabled
            >Skip</button
          >
          <button
            rubyButton
            variant="danger"
            disabled="soft"
            >Delete</button
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ variant: variant(), size: size(), loading: loading(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'secondary')"
              aria-label="Variant"
          /></label>
          <label class="ctrl"
            >Size
            <ruby-select
              [options]="sizeOptions"
              [value]="size()"
              (valueChange)="size.set($event ?? 'md')"
              aria-label="Size"
          /></label>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <button
            rubyButton
            [variant]="variant()"
            [size]="size()"
            [loading]="loading()"
            [disabled]="disabled()"
            >Deploy</button
          >
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .surfaces {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 128px), 1fr));
      gap: 12px;
      width: 100%;
    }
    .surface {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 16px;
      border-radius: var(--r-card);
    }
    .tag {
      font-size: 12px;
      font-weight: 500;
      color: var(--fg-3);
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
  `,
})
export class ActButtonPage {
  protected readonly trash = rubyTrash2;
  protected readonly upload = rubyUpload;
  protected readonly arrow = rubyArrowRight;
  protected readonly loading = signal(false);
  protected readonly variant = signal<RubyButtonVariant>('secondary');
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly disabled = signal(false);
  protected readonly variantOptions = pickOptions<RubyButtonVariant>([
    'primary',
    'secondary',
    'float',
    'ghost',
    'danger',
  ]);
  protected readonly sizeOptions = pickOptions<RubyButtonSize>(['sm', 'md', 'lg']);

  protected load(): void {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1800);
  }
}
