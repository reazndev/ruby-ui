import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuSmoothCaret, ruAtSign, ruLock, ruSearch } from '@reazndev/ruby-ui';
import { SIG_IMPORTS, SIG_STYLES } from '../sig-shared/sig';

@Component({
  selector: 'sc-sig-caret-page',
  imports: [SIG_IMPORTS, RuSmoothCaret],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Smooth caret" lede="The caret smears to where it goes and keeps up with typing.">
      <sc-section title="Smear">
        <div class="sig-tweak">
          <div class="sig-stage">
            <label class="sig-field sized" ruShape ruLayer="-1" [style.--size.px]="size()" [style.--caret]="color()">
              <ru-icon [icon]="ruAtSign" />
              <input id="caret-b" ruSmoothCaret value="smooth caret" aria-label="Smear" [disabled]="disabled()" [readOnly]="readOnly()" />
            </label>
          </div>
          <div class="sig-controls">
            <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 15)" aria-label="Font size">
              <button [ruToggle]="15">15</button>
              <button [ruToggle]="24">24</button>
              <button [ruToggle]="48">48</button>
            </ru-segmented>
            <ru-segmented [value]="color()" (valueChange)="color.set($event ?? 'var(--focus)')" aria-label="Caret color">
              <button ruToggle="var(--focus)">Focus</button>
              <button ruToggle="var(--accent)">Accent</button>
            </ru-segmented>
            <ru-switch [(checked)]="disabled">Disabled</ru-switch>
            <ru-switch [(checked)]="readOnly">Read only</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="Long value and password">
        <label class="sig-field" ruShape ruLayer="-1">
          <ru-icon [icon]="ruSearch" />
          <input ruSmoothCaret value="a value much longer than the field so it scrolls sideways" aria-label="Long value" />
        </label>
        <label class="sig-field" ruShape ruLayer="-1">
          <ru-icon [icon]="ruLock" />
          <input ruSmoothCaret type="password" value="hunter22" aria-label="Password" />
        </label>
      </sc-section>
    </sc-page>
  `,
  styles: [
    SIG_STYLES,
    `
      .sized { width: min(100%, calc(var(--size) * 18)); height: calc(var(--size) * 2.2 + 4px); }
      .sized input { font-size: var(--size); }
    `,
  ],
})
export class SigCaretPage {
  protected readonly ruSearch = ruSearch;
  protected readonly ruAtSign = ruAtSign;
  protected readonly ruLock = ruLock;
  protected readonly size = signal(15);
  protected readonly color = signal('var(--focus)');
  protected readonly disabled = signal(false);
  protected readonly readOnly = signal(false);
}
