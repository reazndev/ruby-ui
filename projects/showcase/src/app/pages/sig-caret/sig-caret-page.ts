import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { rubyAtSign, rubyLock, rubySearch } from '@reazndev/ruby-ui/icons';
import { RubySmoothCaret } from '@reazndev/ruby-ui/signature';
import { SIG_IMPORTS, SIG_STYLES } from '@showcase/pages/sig-shared/sig';

@Component({
  selector: 'sc-sig-caret-page',
  imports: [SIG_IMPORTS, RubySmoothCaret],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Smooth caret"
      lede="The caret smears to where it goes and keeps up with typing."
    >
      <sc-section title="Sizes">
        @for (size of sizes; track size) {
          <label
            class="sig-field sized"
            rubyShape
            rubyLayer="-1"
            [style.--size.px]="size"
          >
            <ruby-icon [icon]="rubyAtSign" />
            <input
              rubySmoothCaret
              value="smooth caret"
              [attr.aria-label]="'Size ' + size"
            />
          </label>
        }
      </sc-section>

      <sc-section title="Large size">
        <ng-container *rubyLazy>
          <label
            class="sig-field sized"
            rubyShape
            rubyLayer="-1"
            style="--size: 48px"
          >
            <ruby-icon [icon]="rubyAtSign" />
            <input
              rubySmoothCaret
              value="smooth caret"
              aria-label="Size 48"
            />
          </label>
        </ng-container>
      </sc-section>

      <sc-section title="Accent caret">
        <ng-container *rubyLazy>
          <label
            class="sig-field sized"
            rubyShape
            rubyLayer="-1"
            style="--size: 15px; --caret: var(--accent)"
          >
            <ruby-icon [icon]="rubyAtSign" />
            <input
              rubySmoothCaret
              value="smooth caret"
              aria-label="Accent caret"
            />
          </label>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <label
            class="sig-field"
            rubyShape
            rubyLayer="-1"
          >
            <ruby-icon [icon]="rubyAtSign" />
            <input
              rubySmoothCaret
              value="smooth caret"
              aria-label="Disabled"
              disabled
            />
          </label>
        </ng-container>
      </sc-section>

      <sc-section title="Read only">
        <ng-container *rubyLazy>
          <label
            class="sig-field"
            rubyShape
            rubyLayer="-1"
          >
            <ruby-icon [icon]="rubyAtSign" />
            <input
              rubySmoothCaret
              value="smooth caret"
              aria-label="Read only"
              readonly
            />
          </label>
        </ng-container>
      </sc-section>

      <sc-section title="Long value and password">
        <ng-container *rubyLazy>
          <label
            class="sig-field"
            rubyShape
            rubyLayer="-1"
          >
            <ruby-icon [icon]="rubySearch" />
            <input
              rubySmoothCaret
              value="a value much longer than the field so it scrolls sideways"
              aria-label="Long value"
            />
          </label>
          <label
            class="sig-field"
            rubyShape
            rubyLayer="-1"
          >
            <ruby-icon [icon]="rubyLock" />
            <input
              rubySmoothCaret
              type="password"
              value="hunter22"
              aria-label="Password"
            />
          </label>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ disabled: disabled(), readOnly: readOnly() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="readOnly">Read only</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <label
            class="sig-field"
            rubyShape
            rubyLayer="-1"
          >
            <ruby-icon [icon]="rubyAtSign" />
            <input
              rubySmoothCaret
              value="smooth caret"
              aria-label="Smooth caret"
              [disabled]="disabled()"
              [readOnly]="readOnly()"
            />
          </label>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    SIG_STYLES,
    `
      .sized {
        width: min(100%, calc(var(--size) * 18));
        height: calc(var(--size) * 2.2 + 4px);
      }
      .sized input {
        font-size: var(--size);
      }
    `,
  ],
})
export class SigCaretPage {
  protected readonly rubySearch = rubySearch;
  protected readonly rubyAtSign = rubyAtSign;
  protected readonly rubyLock = rubyLock;
  protected readonly sizes = [15, 24];
  protected readonly disabled = signal(false);
  protected readonly readOnly = signal(false);
}
