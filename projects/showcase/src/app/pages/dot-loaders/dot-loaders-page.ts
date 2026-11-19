import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DotLoaderVariant, RuDotLoader } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-dot-loaders-page',
  imports: [SC_KIT, RuDotLoader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dot loaders" lede="Waiting states. At Instant they hold a still frame.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-dot-loader [variant]="v.variant" [dot]="7" />
            <ru-dot-loader [variant]="v.variant" [dot]="3" [gap]="1" />
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
})
export class DotLoadersPage {
  protected readonly versions: { name: string; label: string; variant: DotLoaderVariant }[] = [
    { name: 'A', label: 'Orbit', variant: 'orbit' },
    { name: 'B', label: 'Sweep', variant: 'scan' },
    { name: 'C', label: 'Pulse', variant: 'pulse' },
    { name: 'D', label: 'Snake', variant: 'snake' },
    { name: 'E', label: 'Rain', variant: 'rain' },
  ];
}
