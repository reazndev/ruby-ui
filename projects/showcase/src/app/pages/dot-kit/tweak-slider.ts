import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { RubySlider } from '@reazndev/ruby-ui/choice';

/** A Tweak section slider with its name shown beside it; `ruby-slider` alone names it for screen readers only. */
@Component({
  selector: 'sc-tweak-slider',
  imports: [RubySlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="name"
      aria-hidden="true"
      >{{ label() }}</span
    >
    <ruby-slider
      [label]="label()"
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [(value)]="value"
    />
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      width: min(260px, 100%);
    }
    .name {
      flex: none;
      font-size: 13px;
      color: var(--fg-2);
    }
    ruby-slider {
      flex: 1;
      min-width: 0;
    }
  `,
})
export class TweakSlider {
  readonly label = input.required<string>();
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  readonly value = model(0);
}
