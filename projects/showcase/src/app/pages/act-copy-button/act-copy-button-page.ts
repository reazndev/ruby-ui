import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButtonSize, RubyCopyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { SC_KIT } from '../../kit/kit';

type CopyVariant = 'auto' | 'ghost' | 'secondary';

@Component({
  selector: 'sc-act-copy-button-page',
  imports: [SC_KIT, RubyCopyButton, RubyShape, RubyLayer, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Copy button" lede="Copies, then morphs to a check. The look follows the content: an icon alone stays a ghost, with text the label swaps too.">
      <sc-section title="Icon only and with text">
        <div class="snippet" rubyShape rubyLayer="-1">
          <code>npm i &#64;reazndev/ruby-ui</code>
          <button rubyCopyButton value="npm i @reazndev/ruby-ui" aria-label="Copy command"></button>
        </div>
        <button rubyCopyButton value="https://ruby.dev/r/8f2a">Copy link</button>
      </sc-section>

      <sc-section title="Sizes">
        <button rubyCopyButton size="sm" value="sm" aria-label="Copy"></button>
        <button rubyCopyButton value="md" aria-label="Copy"></button>
        <button rubyCopyButton size="lg" value="lg" aria-label="Copy"></button>
        <button rubyCopyButton size="sm" value="sm">Copy</button>
        <button rubyCopyButton size="lg" value="lg">Copy</button>
      </sc-section>

      <sc-section title="Variants and disabled">
        <button rubyCopyButton variant="secondary" value="secondary" aria-label="Copy quiet"></button>
        <button rubyCopyButton variant="secondary" value="token">Copy token</button>
        <button rubyCopyButton value="off" aria-label="Copy" disabled></button>
        <button rubyCopyButton value="off" disabled>Copy link</button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'auto')" aria-label="Variant">
            <button rubyToggle="auto">Auto</button>
            <button rubyToggle="ghost">Ghost</button>
            <button rubyToggle="secondary">Secondary</button>
          </ruby-segmented>
          <ruby-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
            <button rubyToggle="sm">Sm</button>
            <button rubyToggle="md">Md</button>
            <button rubyToggle="lg">Lg</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="withText">Text</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            @if (withText()) {
              <button
                rubyCopyButton
                [variant]="copyVariant()"
                [size]="size()"
                [disabled]="disabled()"
                value="https://ruby.dev/r/8f2a"
              >
                Copy link
              </button>
            } @else {
              <button
                rubyCopyButton
                [variant]="copyVariant()"
                [size]="size()"
                [disabled]="disabled()"
                value="npm i @reazndev/ruby-ui"
                aria-label="Copy command"
              ></button>
            }
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .snippet { display: inline-flex; align-items: center; gap: 12px; max-width: 100%; padding: 4px 4px 4px 16px; border-radius: 14px; }
    code { font: 500 13px var(--font-mono); color: var(--fg-2); white-space: nowrap; }
    .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
    .stage { display: flex; align-items: center; min-height: 44px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
  `,
})
export class ActCopyButtonPage {
  protected readonly variant = signal<CopyVariant>('auto');
  protected readonly copyVariant = computed(() => {
    const v = this.variant();
    return v === 'auto' ? null : v;
  });
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly withText = signal(true);
  protected readonly disabled = signal(false);
}
