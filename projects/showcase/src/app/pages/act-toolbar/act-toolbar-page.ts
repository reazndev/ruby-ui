import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuButton,
  RuIconButton,
  RuToggleButton,
  RuToolbar,
  RuToolbarItem,
  RuToolbarSeparator,
  ruAlignCenter,
  ruAlignLeft,
  ruAlignRight,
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
    <sc-page title="Toolbar" lede="Arrow keys move between items; the nearest item is always hot. Raised neighbours fuse into one shape.">
      <sc-section title="Format: toggle neighbours to fuse and split them">
        <ru-toolbar aria-label="Format">
          @for (t of marks; track t.label) {
            <button ruToggleButton ruToolbarItem iconOnly [icon]="t.icon" [aria-label]="t.label" [(selected)]="t.on"></button>
          }
          <ru-toolbar-separator />
          @for (t of aligns; track t.label) {
            <button ruToggleButton ruToolbarItem iconOnly [icon]="t.icon" [aria-label]="t.label" [(selected)]="t.on"></button>
          }
          <ru-toolbar-separator />
          <button ruIconButton ruToolbarItem [icon]="link" aria-label="Link"></button>
          <button ruIconButton ruToolbarItem [icon]="code" aria-label="Code"></button>
        </ru-toolbar>
      </sc-section>

      <sc-section title="Raised buttons side by side">
        <ru-toolbar aria-label="Insert">
          <button ruIconButton ruToolbarItem variant="secondary" [icon]="link" aria-label="Link"></button>
          <button ruIconButton ruToolbarItem variant="secondary" [icon]="code" aria-label="Code"></button>
          <button ruIconButton ruToolbarItem variant="secondary" [icon]="list" aria-label="List"></button>
          <ru-toolbar-separator />
          <button ruIconButton ruToolbarItem [icon]="bold" aria-label="Bold"></button>
        </ru-toolbar>
      </sc-section>

      <sc-section title="Vertical, and a bare row with a text action">
        <ru-toolbar orientation="vertical" aria-label="Tools">
          @for (t of tools; track t.label) {
            <button ruToggleButton ruToolbarItem iconOnly [icon]="t.icon" [aria-label]="t.label" [(selected)]="t.on"></button>
          }
        </ru-toolbar>
        <ru-toolbar surface="none" aria-label="Selection">
          <button ruButton ruToolbarItem variant="ghost" size="sm">Comment</button>
          <ru-toolbar-separator />
          <button ruToggleButton ruToolbarItem iconOnly size="sm" [icon]="bold" aria-label="Bold"></button>
          <button ruToggleButton ruToolbarItem iconOnly size="sm" [icon]="italic" aria-label="Italic"></button>
        </ru-toolbar>
      </sc-section>

      <sc-section title="Disabled item">
        <ru-toolbar aria-label="Format">
          <button ruToggleButton ruToolbarItem iconOnly [icon]="bold" aria-label="Bold" [(selected)]="locked"></button>
          <button ruToggleButton ruToolbarItem iconOnly [icon]="italic" aria-label="Italic" [selected]="true" disabled ruToolbarItemDisabled></button>
          <button ruToggleButton ruToolbarItem iconOnly [icon]="underline" aria-label="Underline"></button>
        </ru-toolbar>
      </sc-section>
    </sc-page>
  `,
})
export class ActToolbarPage {
  protected readonly marks = [
    { icon: ruBold, label: 'Bold', on: signal(true) },
    { icon: ruItalic, label: 'Italic', on: signal(true) },
    { icon: ruUnderline, label: 'Underline', on: signal(false) },
  ];
  protected readonly aligns = [
    { icon: ruAlignLeft, label: 'Align left', on: signal(true) },
    { icon: ruAlignCenter, label: 'Align center', on: signal(false) },
    { icon: ruAlignRight, label: 'Align right', on: signal(false) },
  ];
  protected readonly tools = [
    { icon: ruList, label: 'List', on: signal(true) },
    { icon: ruLink, label: 'Link', on: signal(true) },
    { icon: ruCode, label: 'Code', on: signal(false) },
  ];
  protected readonly locked = signal(true);
  protected readonly bold = ruBold;
  protected readonly italic = ruItalic;
  protected readonly underline = ruUnderline;
  protected readonly link = ruLink;
  protected readonly code = ruCode;
  protected readonly list = ruList;
}
