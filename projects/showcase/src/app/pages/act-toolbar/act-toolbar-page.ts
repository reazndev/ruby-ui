import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RubyBarSurface,
  RubyButton,
  RubyIconButton,
  RubyToggleButton,
  RubyToolbarImports,
} from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import {
  rubyAlignCenter,
  rubyAlignLeft,
  rubyAlignRight,
  rubyBold,
  rubyCode,
  rubyItalic,
  rubyLink,
  rubyList,
  rubyUnderline,
} from '@reazndev/ruby-ui/icons';
import { RubySeparator } from '@reazndev/ruby-ui/layout';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-toolbar-page',
  imports: [SC_KIT, RubyToolbarImports, RubySeparator, RubyIconButton, RubyToggleButton, RubyButton, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toolbar" lede="Arrow keys move between items; the nearest item is always hot. Selected toggles side by side fuse into one shape. A group holds one value: marks pick any number, alignment picks one.">
      <sc-section title="Format: toggle neighbours to fuse and split them">
        <div class="controls">
          <ruby-segmented [value]="surface()" (valueChange)="surface.set($event ?? 'well')" aria-label="Surface">
            <button rubyToggle="well">Well</button>
            <button rubyToggle="none">None</button>
          </ruby-segmented>
          <ruby-segmented [value]="orientation()" (valueChange)="orientation.set($event ?? 'horizontal')" aria-label="Orientation">
            <button rubyToggle="horizontal">Row</button>
            <button rubyToggle="vertical">Column</button>
          </ruby-segmented>
        </div>
        <ruby-toolbar aria-label="Format" [surface]="surface()" [orientation]="orientation()">
          <ruby-toolbar-group type="multiple" [(value)]="marked" aria-label="Marks">
            @for (t of marks; track t.value) {
              <button [rubyToolbarToggle]="t.value" iconOnly [icon]="t.icon" [aria-label]="t.label"></button>
            }
          </ruby-toolbar-group>
          <ruby-separator [orientation]="divider()" />
          <ruby-toolbar-group type="single" [(value)]="align" aria-label="Align">
            @for (t of aligns; track t.value) {
              <button [rubyToolbarToggle]="t.value" iconOnly [icon]="t.icon" [aria-label]="t.label"></button>
            }
          </ruby-toolbar-group>
          <ruby-separator [orientation]="divider()" />
          <button rubyIconButton rubyToolbarItem [icon]="link" aria-label="Link"></button>
          <button rubyIconButton rubyToolbarItem [icon]="code" aria-label="Code"></button>
        </ruby-toolbar>
      </sc-section>

      <sc-section title="Vertical, and a bare row with a text action">
        <ruby-toolbar orientation="vertical" aria-label="Tools">
          @for (t of tools; track t.label) {
            <button rubyToggleButton rubyToolbarItem iconOnly [icon]="t.icon" [aria-label]="t.label" [(selected)]="t.on"></button>
          }
        </ruby-toolbar>
        <ruby-toolbar tooltips surface="none" aria-label="Selection">
          <button rubyButton rubyToolbarItem variant="ghost" size="sm" aria-label="Comment">Comment</button>
          <ruby-separator orientation="vertical" />
          <button rubyToggleButton rubyToolbarItem iconOnly size="sm" [icon]="bold" aria-label="Bold"></button>
          <button rubyToggleButton rubyToolbarItem iconOnly size="sm" [icon]="italic" aria-label="Italic"></button>
        </ruby-toolbar>
      </sc-section>

      <sc-section title="Disabled item">
        <ruby-toolbar aria-label="Format">
          <button rubyToggleButton rubyToolbarItem iconOnly [icon]="bold" aria-label="Bold" [(selected)]="locked"></button>
          <button rubyToggleButton rubyToolbarItem iconOnly [icon]="italic" aria-label="Italic" [selected]="true" disabled rubyToolbarItemDisabled></button>
          <button rubyToggleButton rubyToolbarItem iconOnly [icon]="underline" aria-label="Underline"></button>
        </ruby-toolbar>
      </sc-section>
    </sc-page>
  `,
  styles: `.controls { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }`,
})
export class ActToolbarPage {
  protected readonly marks = [
    { icon: rubyBold, label: 'Bold', value: 'bold' },
    { icon: rubyItalic, label: 'Italic', value: 'italic' },
    { icon: rubyUnderline, label: 'Underline', value: 'underline' },
  ];
  protected readonly marked = signal(['bold', 'italic']);
  protected readonly aligns = [
    { icon: rubyAlignLeft, label: 'Align left', value: 'left' },
    { icon: rubyAlignCenter, label: 'Align center', value: 'center' },
    { icon: rubyAlignRight, label: 'Align right', value: 'right' },
  ];
  protected readonly align = signal(['left']);
  protected readonly tools = [
    { icon: rubyList, label: 'List', on: signal(true) },
    { icon: rubyLink, label: 'Link', on: signal(true) },
    { icon: rubyCode, label: 'Code', on: signal(false) },
  ];
  protected readonly locked = signal(true);
  protected readonly surface = signal<RubyBarSurface>('well');
  protected readonly orientation = signal<'horizontal' | 'vertical'>('horizontal');
  protected readonly divider = computed(() => this.orientation() === 'horizontal' ? 'vertical' : 'horizontal');
  protected readonly bold = rubyBold;
  protected readonly italic = rubyItalic;
  protected readonly underline = rubyUnderline;
  protected readonly link = rubyLink;
  protected readonly code = rubyCode;
}
