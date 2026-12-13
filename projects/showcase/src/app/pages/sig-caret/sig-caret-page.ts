import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { rubyAtSign, rubyLock, rubySearch } from '@reazndev/ruby-ui/icons';
import { RubySmoothCaret } from '@reazndev/ruby-ui/signature';
import { SIG_IMPORTS, SIG_STYLES } from '../sig-shared/sig';

@Component({
  selector: 'sc-sig-caret-page',
  imports: [SIG_IMPORTS, RubySmoothCaret],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Smooth caret" lede="The caret smears to where it goes and keeps up with typing.">
      <sc-section title="Smear">
        <div class="sig-controls">
          <ruby-segmented [value]="size()" (valueChange)="size.set($event ?? 15)" aria-label="Font size">
            <button [rubyToggle]="15">15</button>
            <button [rubyToggle]="24">24</button>
            <button [rubyToggle]="48">48</button>
          </ruby-segmented>
          <ruby-segmented [value]="color()" (valueChange)="color.set($event ?? 'var(--focus)')" aria-label="Caret color">
            <button rubyToggle="var(--focus)">Focus</button>
            <button rubyToggle="var(--accent)">Accent</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="readOnly">Read only</ruby-switch>
        </div>
        <div class="sig-tweak">
          <div class="sig-stage">
            <label class="sig-field sized" rubyShape rubyLayer="-1" [style.--size.px]="size()" [style.--caret]="color()">
              <ruby-icon [icon]="rubyAtSign" />
              <input id="caret-b" rubySmoothCaret value="smooth caret" aria-label="Smear" [disabled]="disabled()" [readOnly]="readOnly()" />
            </label>
          </div>
        </div>
      </sc-section>

      <sc-section title="Long value and password">
        <label class="sig-field" rubyShape rubyLayer="-1">
          <ruby-icon [icon]="rubySearch" />
          <input rubySmoothCaret value="a value much longer than the field so it scrolls sideways" aria-label="Long value" />
        </label>
        <label class="sig-field" rubyShape rubyLayer="-1">
          <ruby-icon [icon]="rubyLock" />
          <input rubySmoothCaret type="password" value="hunter22" aria-label="Password" />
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
  protected readonly rubySearch = rubySearch;
  protected readonly rubyAtSign = rubyAtSign;
  protected readonly rubyLock = rubyLock;
  protected readonly size = signal(15);
  protected readonly color = signal('var(--focus)');
  protected readonly disabled = signal(false);
  protected readonly readOnly = signal(false);
}
