import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuBarSurface,
  RuButton,
  RuIconButton,
  RuSegmented,
  RuToggle,
  RuToggleButton,
  RuToolbar,
  RuToolbarGroup,
  RuToolbarItem,
  RuToolbarSeparator,
  RuToolbarToggle,
  ruAlignCenter,
  ruAlignLeft,
  ruAlignRight,
  ruBold,
  ruCode,
  ruItalic,
  ruLink,
  ruList,
  ruUnderline,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-toolbar-page',
  imports: [SC_KIT, RuToolbar, RuToolbarGroup, RuToolbarToggle, RuToolbarItem, RuToolbarSeparator, RuIconButton, RuToggleButton, RuButton, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toolbar" lede="Arrow keys move between items; the nearest item is always hot. Selected toggles side by side fuse into one shape. A group holds one value: marks pick any number, alignment picks one.">
      <sc-section title="Format: toggle neighbours to fuse and split them">
        <div class="controls">
          <ru-segmented [value]="surface()" (valueChange)="surface.set($event ?? 'well')" aria-label="Surface">
            <button ruToggle="well">Well</button>
            <button ruToggle="none">None</button>
          </ru-segmented>
          <ru-segmented [value]="orientation()" (valueChange)="orientation.set($event ?? 'horizontal')" aria-label="Orientation">
            <button ruToggle="horizontal">Row</button>
            <button ruToggle="vertical">Column</button>
          </ru-segmented>
        </div>
        <ru-toolbar aria-label="Format" [surface]="surface()" [orientation]="orientation()">
          <ru-toolbar-group type="multiple" [(value)]="marked" aria-label="Marks">
            @for (t of marks; track t.value) {
              <button [ruToolbarToggle]="t.value" iconOnly [icon]="t.icon" [aria-label]="t.label"></button>
            }
          </ru-toolbar-group>
          <ru-toolbar-separator />
          <ru-toolbar-group type="single" [(value)]="align" aria-label="Align">
            @for (t of aligns; track t.value) {
              <button [ruToolbarToggle]="t.value" iconOnly [icon]="t.icon" [aria-label]="t.label"></button>
            }
          </ru-toolbar-group>
          <ru-toolbar-separator />
          <button ruIconButton ruToolbarItem [icon]="link" aria-label="Link"></button>
          <button ruIconButton ruToolbarItem [icon]="code" aria-label="Code"></button>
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
  styles: `.controls { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }`,
})
export class ActToolbarPage {
  protected readonly marks = [
    { icon: ruBold, label: 'Bold', value: 'bold' },
    { icon: ruItalic, label: 'Italic', value: 'italic' },
    { icon: ruUnderline, label: 'Underline', value: 'underline' },
  ];
  protected readonly marked = signal(['bold', 'italic']);
  protected readonly aligns = [
    { icon: ruAlignLeft, label: 'Align left', value: 'left' },
    { icon: ruAlignCenter, label: 'Align center', value: 'center' },
    { icon: ruAlignRight, label: 'Align right', value: 'right' },
  ];
  protected readonly align = signal(['left']);
  protected readonly tools = [
    { icon: ruList, label: 'List', on: signal(true) },
    { icon: ruLink, label: 'Link', on: signal(true) },
    { icon: ruCode, label: 'Code', on: signal(false) },
  ];
  protected readonly locked = signal(true);
  protected readonly surface = signal<RuBarSurface>('well');
  protected readonly orientation = signal<'horizontal' | 'vertical'>('horizontal');
  protected readonly bold = ruBold;
  protected readonly italic = ruItalic;
  protected readonly underline = ruUnderline;
  protected readonly link = ruLink;
  protected readonly code = ruCode;
}
