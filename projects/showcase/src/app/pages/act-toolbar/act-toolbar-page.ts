import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  RuButton,
  RuIconButton,
  RuToggleButton,
  RuToolbar,
  RuToolbarItem,
  RuToolbarSeparator,
  ruAlignCenter,
  ruAlignLeft,
  ruBold,
  ruCode,
  ruItalic,
  ruLink,
  ruList,
  ruUnderline,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-toolbar-page',
  imports: [SC_KIT, RuToolbar, RuToolbarItem, RuToolbarSeparator, RuIconButton, RuToggleButton, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toolbar" lede="Arrow keys move between items; the nearest item is always hot.">
      <sc-versions>
        <sc-version name="A" label="Well tray">
          <ru-toolbar aria-label="Format">
            <button ruToggleButton ruToolbarItem iconOnly [icon]="bold" aria-label="Bold" [selected]="true"></button>
            <button ruToggleButton ruToolbarItem iconOnly [icon]="italic" aria-label="Italic"></button>
            <button ruToggleButton ruToolbarItem iconOnly [icon]="underline" aria-label="Underline"></button>
            <ru-toolbar-separator />
            <button ruIconButton ruToolbarItem [icon]="alignLeft" aria-label="Align left"></button>
            <button ruIconButton ruToolbarItem [icon]="alignCenter" aria-label="Align center"></button>
            <ru-toolbar-separator />
            <button ruIconButton ruToolbarItem [icon]="link" aria-label="Link"></button>
            <button ruIconButton ruToolbarItem [icon]="code" aria-label="Code"></button>
          </ru-toolbar>
        </sc-version>
        <sc-version name="B" label="Floating bar">
          <ru-toolbar surface="float" aria-label="Format">
            <button ruToggleButton ruToolbarItem iconOnly [icon]="bold" aria-label="Bold" [selected]="true"></button>
            <button ruToggleButton ruToolbarItem iconOnly [icon]="italic" aria-label="Italic"></button>
            <button ruToggleButton ruToolbarItem iconOnly [icon]="underline" aria-label="Underline"></button>
            <ru-toolbar-separator />
            <button ruIconButton ruToolbarItem [icon]="alignLeft" aria-label="Align left"></button>
            <button ruIconButton ruToolbarItem [icon]="alignCenter" aria-label="Align center"></button>
            <ru-toolbar-separator />
            <button ruIconButton ruToolbarItem [icon]="link" aria-label="Link"></button>
            <button ruIconButton ruToolbarItem [icon]="code" aria-label="Code"></button>
          </ru-toolbar>
        </sc-version>
        <sc-version name="C" label="Bare row">
          <ru-toolbar surface="none" aria-label="Format">
            <button ruToggleButton ruToolbarItem iconOnly [icon]="bold" aria-label="Bold" [selected]="true"></button>
            <button ruToggleButton ruToolbarItem iconOnly [icon]="italic" aria-label="Italic"></button>
            <button ruToggleButton ruToolbarItem iconOnly [icon]="underline" aria-label="Underline"></button>
            <ru-toolbar-separator />
            <button ruIconButton ruToolbarItem [icon]="alignLeft" aria-label="Align left"></button>
            <button ruIconButton ruToolbarItem [icon]="alignCenter" aria-label="Align center"></button>
            <ru-toolbar-separator />
            <button ruIconButton ruToolbarItem [icon]="link" aria-label="Link"></button>
            <button ruIconButton ruToolbarItem [icon]="code" aria-label="Code"></button>
          </ru-toolbar>
        </sc-version>
      </sc-versions>

      <sc-section title="Vertical, with a text action">
        <ru-toolbar orientation="vertical" aria-label="Tools">
          <button ruIconButton ruToolbarItem [icon]="list" aria-label="List"></button>
          <button ruIconButton ruToolbarItem [icon]="link" aria-label="Link"></button>
          <button ruIconButton ruToolbarItem [icon]="code" aria-label="Code"></button>
        </ru-toolbar>
        <ru-toolbar surface="float" aria-label="Selection">
          <button ruButton ruToolbarItem variant="ghost" size="sm">Comment</button>
          <ru-toolbar-separator />
          <button ruIconButton ruToolbarItem size="sm" [icon]="bold" aria-label="Bold"></button>
          <button ruIconButton ruToolbarItem size="sm" [icon]="italic" aria-label="Italic"></button>
        </ru-toolbar>
      </sc-section>
    </sc-page>
  `,
})
export class ActToolbarPage {
  protected readonly bold = ruBold;
  protected readonly italic = ruItalic;
  protected readonly underline = ruUnderline;
  protected readonly alignLeft = ruAlignLeft;
  protected readonly alignCenter = ruAlignCenter;
  protected readonly link = ruLink;
  protected readonly code = ruCode;
  protected readonly list = ruList;
}
