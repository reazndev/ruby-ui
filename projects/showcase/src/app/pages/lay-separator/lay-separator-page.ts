import { ChangeDetectionStrategy, Component } from '@angular/core';
import { rubyBold, rubyItalic, rubyLink, rubyUnderline } from '@reazndev/ruby-ui/icons';
import { RubyCard, RubySeparator } from '@reazndev/ruby-ui/layout';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';

@Component({
  selector: 'sc-lay-separator-page',
  imports: [LAY_IMPORTS, RubySeparator, RubyCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Separator"
      lede="A hairline. Use rarely; spacing separates first."
    >
      <sc-section title="Horizontal">
        <ruby-card class="demo">
          <span class="t">Notifications</span>
          <ruby-separator />
          <span class="m">Mentions and replies</span>
        </ruby-card>
      </sc-section>

      <sc-section title="Vertical">
        <ng-container *rubyLazy>
          <div class="tools">
            <button
              rubyIconButton
              [icon]="rubyBold"
              aria-label="Bold"
            ></button>
            <button
              rubyIconButton
              [icon]="rubyItalic"
              aria-label="Italic"
            ></button>
            <ruby-separator orientation="vertical" />
            <button
              rubyIconButton
              [icon]="rubyUnderline"
              aria-label="Underline"
            ></button>
            <button
              rubyIconButton
              [icon]="rubyLink"
              aria-label="Link"
            ></button>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .tools {
        display: flex;
        align-items: center;
        gap: 2px;
        height: 34px;
      }
      .tools ruby-separator {
        margin: 6px 6px;
      }
    `,
  ],
})
export class LaySeparatorPage {
  protected readonly rubyBold = rubyBold;
  protected readonly rubyItalic = rubyItalic;
  protected readonly rubyUnderline = rubyUnderline;
  protected readonly rubyLink = rubyLink;
}
