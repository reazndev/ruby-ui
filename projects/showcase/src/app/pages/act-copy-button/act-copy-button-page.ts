import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { type RubyButtonSize, RubyCopyButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-act-copy-button-page',
  imports: [SC_KIT, RubyCopyButton, RubyShape, RubyLayer, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Copy button"
      lede="Copies, then morphs to a check. The look follows the content: an icon alone stays a ghost, with text the label swaps too."
    >
      <sc-section title="Icon only and with text">
        <div
          class="snippet"
          rubyShape
          rubyLayer="-1"
        >
          <code>npm i &#64;reazndev/ruby-ui</code>
          <button
            rubyCopyButton
            value="npm i @reazndev/ruby-ui"
            aria-label="Copy command"
          ></button>
        </div>
        <button
          rubyCopyButton
          value="https://ruby.dev/r/8f2a"
          >Copy link</button
        >
      </sc-section>

      <sc-section title="Sizes">
        <ng-container *rubyLazy>
          <button
            rubyCopyButton
            size="sm"
            value="sm"
            aria-label="Copy"
          ></button>
          <button
            rubyCopyButton
            value="md"
            aria-label="Copy"
          ></button>
          <button
            rubyCopyButton
            size="lg"
            value="lg"
            aria-label="Copy"
          ></button>
          <button
            rubyCopyButton
            size="sm"
            value="sm"
            >Copy</button
          >
          <button
            rubyCopyButton
            size="lg"
            value="lg"
            >Copy</button
          >
        </ng-container>
      </sc-section>

      <sc-section title="Variants and disabled">
        <ng-container *rubyLazy>
          <button
            rubyCopyButton
            variant="secondary"
            value="secondary"
            aria-label="Copy quiet"
          ></button>
          <button
            rubyCopyButton
            variant="secondary"
            value="token"
            >Copy token</button
          >
          <button
            rubyCopyButton
            value="off"
            aria-label="Copy"
            disabled
          ></button>
          <button
            rubyCopyButton
            value="off"
            disabled
            >Copy link</button
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ variant: variant(), size: size(), disabled: disabled() }"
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
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <button
            rubyCopyButton
            [variant]="variant()"
            [size]="size()"
            [disabled]="disabled()"
            value="https://ruby.dev/r/8f2a"
            >Copy link</button
          >
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .snippet {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      max-width: 100%;
      padding: 4px 4px 4px 16px;
      border-radius: 14px;
    }
    code {
      font: 500 13px var(--font-mono);
      color: var(--fg-2);
      white-space: nowrap;
    }
  `,
})
export class ActCopyButtonPage {
  protected readonly variant = signal<'ghost' | 'secondary'>('secondary');
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly disabled = signal(false);
  protected readonly variantOptions = pickOptions<'ghost' | 'secondary'>(['ghost', 'secondary']);
  protected readonly sizeOptions = pickOptions<RubyButtonSize>(['sm', 'md', 'lg']);
}
