import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RubyButton,
  RubyButtonGroup,
  type RubyButtonGroupVariant,
  type RubyButtonSize,
  RubyIconButton,
} from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  rubyAlignCenter,
  rubyAlignLeft,
  rubyAlignRight,
  rubyChevronLeft,
  rubyChevronRight,
} from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-act-button-group-page',
  imports: [SC_KIT, RubyButton, RubyIconButton, RubyButtonGroup, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Button group"
      lede="One outline for joined buttons with hairline seams."
    >
      <sc-section title="Variants">
        <ruby-button-group aria-label="Align">
          <button
            rubyButton
            [icon]="left"
            >Left</button
          >
          <button
            rubyButton
            [icon]="center"
            >Center</button
          >
          <button
            rubyButton
            [icon]="right"
            >Right</button
          >
        </ruby-button-group>
        <ruby-button-group
          variant="primary"
          aria-label="Page"
        >
          <button
            rubyButton
            [icon]="prev"
            >Back</button
          >
          <button
            rubyButton
            [iconEnd]="next"
            >Next</button
          >
        </ruby-button-group>
      </sc-section>

      <sc-section title="Icons only, small and disabled">
        <ng-container *rubyLazy>
          <ruby-button-group aria-label="Align icons">
            <button
              rubyIconButton
              variant="secondary"
              [icon]="left"
              aria-label="Left"
            ></button>
            <button
              rubyIconButton
              variant="secondary"
              [icon]="center"
              aria-label="Center"
            ></button>
            <button
              rubyIconButton
              variant="secondary"
              [icon]="right"
              aria-label="Right"
            ></button>
          </ruby-button-group>
          <ruby-button-group aria-label="Partial disabled">
            <button
              rubyButton
              size="sm"
              [icon]="prev"
              >Back</button
            >
            <button
              rubyButton
              size="sm"
              disabled
              [iconEnd]="next"
              >Next</button
            >
          </ruby-button-group>
          <ruby-button-group aria-label="All disabled">
            <button
              rubyButton
              size="sm"
              disabled
              [icon]="prev"
              >Back</button
            >
            <button
              rubyButton
              size="sm"
              disabled
              [iconEnd]="next"
              >Next</button
            >
          </ruby-button-group>
        </ng-container>
      </sc-section>

      <sc-section title="Sizes">
        <ng-container *rubyLazy>
          <ruby-button-group aria-label="Small">
            <button
              rubyButton
              size="sm"
              [icon]="left"
              >Left</button
            >
            <button
              rubyButton
              size="sm"
              [icon]="center"
              >Center</button
            >
            <button
              rubyButton
              size="sm"
              [icon]="right"
              >Right</button
            >
          </ruby-button-group>
          <ruby-button-group aria-label="Medium">
            <button
              rubyButton
              [icon]="left"
              >Left</button
            >
            <button
              rubyButton
              [icon]="center"
              >Center</button
            >
            <button
              rubyButton
              [icon]="right"
              >Right</button
            >
          </ruby-button-group>
          <ruby-button-group aria-label="Large">
            <button
              rubyButton
              size="lg"
              [icon]="left"
              >Left</button
            >
            <button
              rubyButton
              size="lg"
              [icon]="center"
              >Center</button
            >
            <button
              rubyButton
              size="lg"
              [icon]="right"
              >Right</button
            >
          </ruby-button-group>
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
          <ruby-button-group
            [variant]="variant()"
            aria-label="Align"
          >
            <button
              rubyButton
              [size]="size()"
              [disabled]="disabled()"
              [icon]="left"
              >Left</button
            >
            <button
              rubyButton
              [size]="size()"
              [disabled]="disabled()"
              [icon]="center"
              >Center</button
            >
            <button
              rubyButton
              [size]="size()"
              [disabled]="disabled()"
              [icon]="right"
              >Right</button
            >
          </ruby-button-group>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
})
export class ActButtonGroupPage {
  protected readonly left = rubyAlignLeft;
  protected readonly center = rubyAlignCenter;
  protected readonly right = rubyAlignRight;
  protected readonly prev = rubyChevronLeft;
  protected readonly next = rubyChevronRight;

  protected readonly variant = signal<RubyButtonGroupVariant>('secondary');
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly disabled = signal(false);
  protected readonly variantOptions = pickOptions<RubyButtonGroupVariant>(['secondary', 'primary']);
  protected readonly sizeOptions = pickOptions<RubyButtonSize>(['sm', 'md', 'lg']);
}
