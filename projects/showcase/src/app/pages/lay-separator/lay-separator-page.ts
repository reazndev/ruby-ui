import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCard, RuSeparator, ruBold, ruItalic, ruLink, ruUnderline } from '@reazndev/ruby-ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-separator-page',
  imports: [LAY_IMPORTS, RuSeparator, RuCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Separator" lede="A hairline. Use rarely; spacing separates first.">
      <sc-section title="Horizontal">
        <ru-card class="demo">
          <span class="t">Notifications</span>
          <ru-separator />
          <span class="m">Mentions and replies</span>
        </ru-card>
      </sc-section>

      <sc-section title="Vertical">
        <div class="tools">
          <button ruIconButton [icon]="ruBold" aria-label="Bold"></button>
          <button ruIconButton [icon]="ruItalic" aria-label="Italic"></button>
          <ru-separator orientation="vertical" />
          <button ruIconButton [icon]="ruUnderline" aria-label="Underline"></button>
          <button ruIconButton [icon]="ruLink" aria-label="Link"></button>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .tools { display: flex; align-items: center; gap: 2px; height: 34px; }
      .tools ru-separator { margin: 6px 6px; }
    `,
  ],
})
export class LaySeparatorPage {
  protected readonly ruBold = ruBold;
  protected readonly ruItalic = ruItalic;
  protected readonly ruUnderline = ruUnderline;
  protected readonly ruLink = ruLink;
}
