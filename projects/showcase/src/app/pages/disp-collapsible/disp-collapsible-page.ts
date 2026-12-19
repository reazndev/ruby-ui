import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RubyCollapsible,
  RubyCollapsibleContent,
  RubyCollapsibleTrigger,
} from '@reazndev/ruby-ui/display';
import { rubyChevronDown } from '@reazndev/ruby-ui/icons';
import { DISP_IMPORTS, DISP_STYLES } from '@showcase/pages/disp-shared/disp';

@Component({
  selector: 'sc-disp-collapsible-page',
  imports: [DISP_IMPORTS, RubyCollapsible, RubyCollapsibleTrigger, RubyCollapsibleContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Collapsible"
      lede="Shows and hides content with animated height."
    >
      <sc-section title="Inline row">
        <div
          rubyCollapsible
          class="demo"
        >
          <button rubyCollapsibleTrigger
            >Advanced
            <ruby-icon
              class="ruby-chevron"
              [icon]="rubyChevronDown"
          /></button>
          <ruby-collapsible-content>
            <p class="m body">Retries, timeouts and the region used for new deploys.</p>
          </ruby-collapsible-content>
        </div>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <div
            rubyCollapsible
            class="demo"
            disabled
          >
            <button rubyCollapsibleTrigger
              >Advanced
              <ruby-icon
                class="ruby-chevron"
                [icon]="rubyChevronDown"
            /></button>
            <ruby-collapsible-content>
              <p class="m body">Retries, timeouts and the region used for new deploys.</p>
            </ruby-collapsible-content>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Long content">
        <ng-container *rubyLazy>
          <div
            rubyCollapsible
            class="demo"
          >
            <button rubyCollapsibleTrigger
              >Release notes
              <ruby-icon
                class="ruby-chevron"
                [icon]="rubyChevronDown"
            /></button>
            <ruby-collapsible-content>
              <p class="m body">
                The shape engine now draws every corner in one pass. Accordions share one easing
                curve per item, avatar stacks fan without dead zones, and skeletons take the size of
                the content they stand in for.
              </p>
            </ruby-collapsible-content>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ open: open(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="open">Open</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div
            rubyCollapsible
            class="demo"
            [(open)]="open"
            [disabled]="disabled()"
          >
            <button rubyCollapsibleTrigger
              >Advanced
              <ruby-icon
                class="ruby-chevron"
                [icon]="rubyChevronDown"
            /></button>
            <ruby-collapsible-content>
              <p class="m body">Retries, timeouts and the region used for new deploys.</p>
            </ruby-collapsible-content>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    DISP_STYLES,
    `
      .body {
        margin: 6px 0 0;
      }
    `,
  ],
})
export class DispCollapsiblePage {
  protected readonly rubyChevronDown = rubyChevronDown;
  protected readonly open = signal(false);
  protected readonly disabled = signal(false);
}
