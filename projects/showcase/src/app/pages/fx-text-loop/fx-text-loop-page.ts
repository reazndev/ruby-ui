import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyTextLoop } from '@reazndev/ruby-ui/effects';
import { FX_IMPORTS } from '../fx-shared/fx';

@Component({
  selector: 'sc-fx-text-loop-page',
  imports: [FX_IMPORTS, RubyTextLoop, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Text loop" lede="Words cycle in place; the width follows.">
      <div class="fx-controls">
        <ruby-segmented aria-label="Interval" [value]="'' + interval()" (valueChange)="$event && interval.set(+$event)">
          <button rubyToggle="1400">1.4 s</button>
          <button rubyToggle="2600">2.6 s</button>
          <button rubyToggle="4000">4.0 s</button>
        </ruby-segmented>
      </div>

      <sc-section>
        <p class="line">Feels <ruby-text-loop class="word" [words]="words" [interval]="interval()" /></p>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .line { margin: 0; font-size: 30px; font-weight: 650; letter-spacing: -0.02em; white-space: nowrap; }
      .word { color: var(--accent-fg); }
    `,
  ],
})
export class FxTextLoopPage {
  protected readonly words = ['tactile', 'quick', 'quiet', 'precise', 'yours'];
  protected readonly interval = signal(2600);
}
