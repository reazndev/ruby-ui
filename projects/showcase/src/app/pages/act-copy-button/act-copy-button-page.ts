import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RuButtonSize,
  RuCopyButton,
  RuLayer,
  RuSegmented,
  RuShape,
  RuSwitch,
  RuToggle,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

type CopyVariant = 'auto' | 'ghost' | 'secondary' | 'raised';

@Component({
  selector: 'sc-act-copy-button-page',
  imports: [SC_KIT, RuCopyButton, RuShape, RuLayer, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Copy button" lede="Copies, then morphs to a check. The look follows the content: an icon alone stays a ghost, with text the label swaps too.">
      <sc-section title="Icon only and with text">
        <div class="snippet" ruShape ruLayer="-1">
          <code>npm i &#64;reazndev/ruby-ui</code>
          <button ruCopyButton value="npm i @reazndev/ruby-ui" aria-label="Copy command"></button>
        </div>
        <button ruCopyButton value="https://ruby.dev/r/8f2a">Copy link</button>
      </sc-section>

      <sc-section title="Sizes">
        <button ruCopyButton size="sm" value="sm" aria-label="Copy"></button>
        <button ruCopyButton value="md" aria-label="Copy"></button>
        <button ruCopyButton size="lg" value="lg" aria-label="Copy"></button>
        <button ruCopyButton size="sm" value="sm">Copy</button>
        <button ruCopyButton size="lg" value="lg">Copy</button>
      </sc-section>

      <sc-section title="Variants and disabled">
        <button ruCopyButton variant="raised" value="raised" aria-label="Copy raised"></button>
        <button ruCopyButton variant="secondary" value="secondary" aria-label="Copy quiet"></button>
        <button ruCopyButton variant="raised" value="raised-text">Copy token</button>
        <button ruCopyButton value="off" aria-label="Copy" disabled></button>
        <button ruCopyButton value="off" disabled>Copy link</button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            @if (withText()) {
              <button
                ruCopyButton
                [variant]="copyVariant()"
                [size]="size()"
                [disabled]="disabled()"
                value="https://ruby.dev/r/8f2a"
              >
                Copy link
              </button>
            } @else {
              <button
                ruCopyButton
                [variant]="copyVariant()"
                [size]="size()"
                [disabled]="disabled()"
                value="npm i @reazndev/ruby-ui"
                aria-label="Copy command"
              ></button>
            }
          </div>
          <div class="controls">
            <ru-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'auto')" aria-label="Variant">
              <button ruToggle="auto">Auto</button>
              <button ruToggle="ghost">Ghost</button>
              <button ruToggle="secondary">Secondary</button>
              <button ruToggle="raised">Raised</button>
            </ru-segmented>
            <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
              <button ruToggle="sm">Sm</button>
              <button ruToggle="md">Md</button>
              <button ruToggle="lg">Lg</button>
            </ru-segmented>
            <ru-switch [(checked)]="withText">Text</ru-switch>
            <ru-switch [(checked)]="disabled">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .snippet { display: inline-flex; align-items: center; gap: 12px; max-width: 100%; padding: 4px 4px 4px 16px; border-radius: 14px; }
    code { font: 500 13px ui-monospace, monospace; color: var(--fg-2); white-space: nowrap; }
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
  protected readonly size = signal<RuButtonSize>('md');
  protected readonly withText = signal(true);
  protected readonly disabled = signal(false);
}
