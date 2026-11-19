import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCard, RuSeparator, RuSeparatorVariant, ruBold, ruItalic, ruLink, ruUnderline } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-separator-page',
  imports: [LAY_IMPORTS, RuSeparator, RuCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Separator" lede="Use rarely; spacing separates first.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-card class="demo">
              <span class="t">Notifications</span>
              <ru-separator [variant]="v.variant" />
              <span class="m">Mentions and replies</span>
              <div class="tools">
                <button ruIconButton [icon]="ruBold" aria-label="Bold"></button>
                <button ruIconButton [icon]="ruItalic" aria-label="Italic"></button>
                <ru-separator orientation="vertical" [variant]="v.variant" />
                <button ruIconButton [icon]="ruUnderline" aria-label="Underline"></button>
                <button ruIconButton [icon]="ruLink" aria-label="Link"></button>
              </div>
            </ru-card>
          </sc-version>
        }
      </sc-versions>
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
  protected readonly versions: { name: string; label: string; variant: RuSeparatorVariant }[] = [
    { name: 'A', label: 'Hairline', variant: 'line' },
    { name: 'B', label: 'Groove', variant: 'groove' },
    { name: 'C', label: 'Fade ends', variant: 'fade' },
  ];
  protected readonly ruBold = ruBold;
  protected readonly ruItalic = ruItalic;
  protected readonly ruUnderline = ruUnderline;
  protected readonly ruLink = ruLink;
}
