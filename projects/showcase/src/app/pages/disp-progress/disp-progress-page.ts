import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyProgress } from '@reazndev/ruby-ui/display';
import { rubyLoader, rubyMinus, rubyPlus } from '@reazndev/ruby-ui/icons';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-progress-page',
  imports: [LAY_IMPORTS, RubyProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Progress" lede="Track −1, ruby fill. No value means indeterminate.">
      <div class="controls">
        <button rubyIconButton round variant="secondary" [icon]="rubyMinus" aria-label="Less" (click)="step(-15)"></button>
        <button rubyIconButton round variant="secondary" [icon]="rubyPlus" aria-label="More" (click)="step(15)"></button>
        <button rubyButton [icon]="rubyLoader" [attr.aria-pressed]="value() === null" (click)="toggle()">Indeterminate</button>
      </div>
      <sc-versions>
        <sc-version name="bar" label="Well bar · default">
          <div class="demo col">
            <ruby-progress [value]="value()" aria-label="Upload" />
            <ruby-progress [value]="value()" aria-label="Upload" style="--track-h: 4px" />
          </div>
        </sc-version>
        <sc-version name="ring" label="Ring">
          <ruby-progress variant="ring" [value]="value()" [size]="72" showValue aria-label="Upload" />
          <ruby-progress variant="ring" [value]="value()" [size]="28" aria-label="Upload" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.col { display: grid; gap: 18px; }`],
})
export class DispProgressPage {
  protected readonly value = signal<number | null>(45);
  private last = 45;
  protected readonly rubyMinus = rubyMinus;
  protected readonly rubyPlus = rubyPlus;
  protected readonly rubyLoader = rubyLoader;

  protected step(by: number): void {
    this.last = Math.max(0, Math.min(100, (this.value() ?? this.last) + by));
    this.value.set(this.last);
  }

  protected toggle(): void {
    this.value.set(this.value() === null ? this.last : null);
  }
}
