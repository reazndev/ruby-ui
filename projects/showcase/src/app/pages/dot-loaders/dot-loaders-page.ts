import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DotLoaderVariant, DotShape, RuDotLoader } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { TWEAK_IMPORTS } from '../dot-kit/dot-kit';

@Component({
  selector: 'sc-dot-loaders-page',
  imports: [SC_KIT, RuDotLoader, TWEAK_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dot loaders" lede="Waiting states. At Instant they hold a still frame.">
      <sc-versions>
        @for (v of variants; track v.variant) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-dot-loader [variant]="v.variant" [dot]="7" />
            <ru-dot-loader [variant]="v.variant" [dot]="3" [gap]="1" />
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Tweak">
        <div class="tweak">
          <ru-dot-loader [variant]="variant()" [dot]="dot()" [gap]="gap()" [shape]="shape()" />
          <div class="tweak-controls">
            <ru-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'sweep')" aria-label="Variant">
              @for (v of variants; track v.variant) {
                <button [ruToggle]="v.variant">{{ v.name }}</button>
              }
            </ru-segmented>
            <ru-segmented [value]="shape()" (valueChange)="shape.set($event ?? 'round')" aria-label="Shape">
              <button ruToggle="round">Round</button>
              <button ruToggle="square">Square</button>
            </ru-segmented>
            <sc-tweak-slider label="Dot" [min]="2" [max]="12" [(value)]="dot" />
            <sc-tweak-slider label="Gap" [min]="0" [max]="4" [(value)]="gap" />
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../dot-kit/_tweak.scss',
})
export class DotLoadersPage {
  protected readonly variants: { name: string; label: string; variant: DotLoaderVariant }[] = [
    { name: 'Sweep', label: 'variant="sweep", default', variant: 'sweep' },
    { name: 'Pulse', label: 'variant="pulse"', variant: 'pulse' },
    { name: 'Snake', label: 'variant="snake"', variant: 'snake' },
  ];
  protected readonly variant = signal<DotLoaderVariant>('sweep');
  protected readonly shape = signal<DotShape>('round');
  protected readonly dot = signal(6);
  protected readonly gap = signal(2);
}
