import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuTextLoop } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

@Component({
  selector: 'sc-fx-text-loop-page',
  imports: [FX_IMPORTS, RuTextLoop],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Text loop" lede="Words cycle in place; the width follows.">
      <sc-versions>
        @for (v of versions; track v.variant) {
          <sc-version [name]="v.name" [label]="v.label">
            <p class="line">Feels <ru-text-loop class="word" [words]="words" [variant]="v.variant" /></p>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .line { margin: 0; font-size: 30px; font-weight: 650; letter-spacing: -0.02em; white-space: nowrap; }
    .word { color: var(--ruby-900); }
  `,
})
export class FxTextLoopPage {
  protected readonly words = ['tactile', 'quick', 'quiet', 'precise', 'yours'];
  protected readonly versions = [
    { name: 'A', label: 'Vertical roll', variant: 'roll' },
    { name: 'B', label: 'Blur cross-fade', variant: 'blur' },
    { name: 'C', label: 'Letter stagger', variant: 'letters' },
  ] as const;
}
