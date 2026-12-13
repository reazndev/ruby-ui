import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyMeter } from '@reazndev/ruby-ui/display';
import { rubyMinus, rubyPlus } from '@reazndev/ruby-ui/icons';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-meter-page',
  imports: [LAY_IMPORTS, RubyMeter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Meter" lede="A known range. The fill turns at 75% and 90%.">
      <div class="controls">
        <button rubyIconButton round variant="secondary" [icon]="rubyMinus" aria-label="Less" (click)="step(-1.5)"></button>
        <button rubyIconButton round variant="secondary" [icon]="rubyPlus" aria-label="More" (click)="step(1.5)"></button>
      </div>
      <sc-versions>
        <sc-version name="bar" label="Bar with ticks · default">
          <div class="demo quota">
            <div class="row between"><span class="m">Storage</span><span class="s">{{ used() }} of 20 GB</span></div>
            <ruby-meter [value]="used()" [max]="20" [warn]="15" [danger]="18" aria-label="Storage" />
          </div>
        </sc-version>
        <sc-version name="gauge" label="Half gauge">
          <ruby-meter variant="gauge" [value]="used()" [max]="20" [warn]="15" [danger]="18" aria-label="Storage" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.quota { display: grid; gap: 12px; } .between { justify-content: space-between; }`],
})
export class DispMeterPage {
  protected readonly used = signal(12);
  protected readonly rubyMinus = rubyMinus;
  protected readonly rubyPlus = rubyPlus;

  protected step(by: number): void {
    this.used.set(Math.max(0, Math.min(20, this.used() + by)));
  }
}
