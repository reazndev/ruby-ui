import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuProgress, ruLoader, ruMinus, ruPlus } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-progress-page',
  imports: [LAY_IMPORTS, RuProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Progress" lede="Track −2, ruby fill. No value means indeterminate.">
      <div class="controls">
        <button ruIconButton round variant="secondary" [icon]="ruMinus" aria-label="Less" (click)="step(-15)"></button>
        <button ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="More" (click)="step(15)"></button>
        <button ruButton [icon]="ruLoader" [attr.aria-pressed]="value() === null" (click)="toggle()">Indeterminate</button>
      </div>
      <sc-versions>
        <sc-version name="A" label="Well bar">
          <div class="demo col">
            <ru-progress [value]="value()" aria-label="Upload" />
            <ru-progress [value]="value()" aria-label="Upload" style="--track-h: 4px" />
          </div>
        </sc-version>
        <sc-version name="B" label="Lit cells">
          <div class="demo col">
            <ru-progress variant="segments" [value]="value()" aria-label="Upload" />
            <ru-progress variant="segments" [segments]="24" [value]="value()" aria-label="Upload" style="--track-h: 4px" />
          </div>
        </sc-version>
        <sc-version name="C" label="Ring">
          <ru-progress variant="ring" [value]="value()" [size]="72" showValue aria-label="Upload" />
          <ru-progress variant="ring" [value]="value()" [size]="28" aria-label="Upload" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.col { display: grid; gap: 18px; }`],
})
export class DispProgressPage {
  protected readonly value = signal<number | null>(45);
  private last = 45;
  protected readonly ruMinus = ruMinus;
  protected readonly ruPlus = ruPlus;
  protected readonly ruLoader = ruLoader;

  protected step(by: number): void {
    this.last = Math.max(0, Math.min(100, (this.value() ?? this.last) + by));
    this.value.set(this.last);
  }

  protected toggle(): void {
    this.value.set(this.value() === null ? this.last : null);
  }
}
