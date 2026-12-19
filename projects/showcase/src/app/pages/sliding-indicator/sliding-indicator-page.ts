import {
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  signal,
  viewChildren,
} from '@angular/core';
import { RubyHoverZone, RubyIndicator, RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { SC_KIT } from '@showcase/kit/kit';

@Component({
  selector: 'sc-sliding-indicator-page',
  imports: [SC_KIT, RubyShape, RubyLayer, RubyIndicator, RubyHoverZone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Sliding indicator"
      lede="A thumb that slides to the active item and blurs while it travels."
    >
      <sc-section title="Row">
        <div
          class="track"
          rubyShape
          rubyLayer="-1"
          role="radiogroup"
          rubyHoverZone="button"
        >
          <span
            class="thumb"
            [rubyIndicator]="active()"
            rubyShape
            rubyLayer="1"
            rubyPaint="control"
          ></span>
          @for (o of options; track o; let i = $index) {
            <button
              #opt
              role="radio"
              [attr.aria-checked]="selected() === i"
              (click)="selected.set(i)"
              >{{ o }}</button
            >
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .track {
      position: relative;
      display: inline-flex;
      padding: 3px;
      border-radius: var(--r);
    }
    .thumb {
      border-radius: var(--r);
    }
    button {
      position: relative;
      z-index: 1;
      height: 30px;
      padding: 0 14px;
      border: 0;
      background: none;
      color: var(--fg-2);
      font: 500 13px var(--font);
      white-space: nowrap;
      cursor: pointer;
      transition: color var(--t-hover) var(--ease-out);
    }
    button:is([data-hot], [aria-checked='true']) {
      color: var(--fg);
    }
  `,
})
export class SlidingIndicatorPage {
  protected readonly options = ['Day', 'Week', 'Month', 'Quarter', 'Year'];
  protected readonly selected = signal(1);
  private readonly buttons = viewChildren<ElementRef<HTMLElement>>('opt');
  protected readonly active = computed(() => this.buttons()[this.selected()] ?? null);
}
