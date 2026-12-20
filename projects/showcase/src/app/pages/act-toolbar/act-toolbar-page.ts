import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  type RubyBarSurface,
  RubyButton,
  RubyIconButton,
  RubyToggleButton,
  type RubyToolbarGroupType,
  RubyToolbarImports,
} from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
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
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-act-toolbar-page',
  imports: [
    SC_KIT,
    RubyToolbarImports,
    RubySeparator,
    RubyIconButton,
    RubyToggleButton,
    RubyButton,
    RubySelect,
    RubySwitch,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Toolbar"
      lede="Arrow keys move between items; the nearest item is always hot. Selected toggles side by side fuse into one shape. A group holds one value: marks pick any number, alignment picks one."
    >
      <sc-section title="Format: toggle neighbours to fuse and split them">
        <ruby-toolbar aria-label="Format">
          <ruby-toolbar-group
            type="multiple"
            [(value)]="marked"
            aria-label="Marks"
          >
            @for (t of marks; track t.value) {
              <button
                [rubyToolbarToggle]="t.value"
                iconOnly
                [icon]="t.icon"
                [aria-label]="t.label"
              ></button>
            }
          </ruby-toolbar-group>
          <ruby-separator orientation="vertical" />
          <ruby-toolbar-group
            type="single"
            [(value)]="align"
            aria-label="Align"
          >
            @for (t of aligns; track t.value) {
              <button
                [rubyToolbarToggle]="t.value"
                iconOnly
                [icon]="t.icon"
                [aria-label]="t.label"
              ></button>
            }
          </ruby-toolbar-group>
          <ruby-separator orientation="vertical" />
          <button
            rubyIconButton
            rubyToolbarItem
            [icon]="link"
            aria-label="Link"
          ></button>
          <button
            rubyIconButton
            rubyToolbarItem
            [icon]="code"
            aria-label="Code"
          ></button>
        </ruby-toolbar>
      </sc-section>

      <sc-section title="Vertical, and a bare row with a text action">
        <ng-container *rubyLazy>
          <ruby-toolbar
            orientation="vertical"
            aria-label="Tools"
          >
            @for (t of tools; track t.label) {
              <button
                rubyToggleButton
                rubyToolbarItem
                iconOnly
                [icon]="t.icon"
                [aria-label]="t.label"
                [(selected)]="t.on"
              ></button>
            }
          </ruby-toolbar>
          <ruby-toolbar
            tooltips
            surface="none"
            aria-label="Selection"
          >
            <button
              rubyButton
              rubyToolbarItem
              variant="ghost"
              size="sm"
              aria-label="Comment"
              >Comment</button
            >
            <ruby-separator orientation="vertical" />
            <button
              rubyToggleButton
              rubyToolbarItem
              iconOnly
              size="sm"
              [icon]="bold"
              aria-label="Bold"
            ></button>
            <button
              rubyToggleButton
              rubyToolbarItem
              iconOnly
              size="sm"
              [icon]="italic"
              aria-label="Italic"
            ></button>
          </ruby-toolbar>
        </ng-container>
      </sc-section>

      <sc-section title="Without a surface">
        <ng-container *rubyLazy>
          <ruby-toolbar
            surface="none"
            aria-label="Format"
          >
            <button
              rubyToggleButton
              rubyToolbarItem
              iconOnly
              [icon]="bold"
              aria-label="Bold"
              [selected]="true"
            ></button>
            <button
              rubyToggleButton
              rubyToolbarItem
              iconOnly
              [icon]="italic"
              aria-label="Italic"
            ></button>
            <button
              rubyToggleButton
              rubyToolbarItem
              iconOnly
              [icon]="underline"
              aria-label="Underline"
            ></button>
          </ruby-toolbar>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled item">
        <ng-container *rubyLazy>
          <ruby-toolbar aria-label="Format">
            <button
              rubyToggleButton
              rubyToolbarItem
              iconOnly
              [icon]="bold"
              aria-label="Bold"
              [(selected)]="locked"
            ></button>
            <button
              rubyToggleButton
              rubyToolbarItem
              iconOnly
              [icon]="italic"
              aria-label="Italic"
              [selected]="true"
              disabled
              rubyToolbarItemDisabled
            ></button>
            <button
              rubyToggleButton
              rubyToolbarItem
              iconOnly
              [icon]="underline"
              aria-label="Underline"
            ></button>
          </ruby-toolbar>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          surface: surface(),
          orientation: orientation(),
          tooltips: tooltips(),
          type: type(),
          disabled: disabled(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Surface
            <ruby-select
              [options]="surfaceOptions"
              [value]="surface()"
              (valueChange)="surface.set($event ?? 'well')"
              aria-label="Surface"
          /></label>
          <label class="ctrl"
            >Orientation
            <ruby-select
              [options]="orientationOptions"
              [value]="orientation()"
              (valueChange)="orientation.set($event ?? 'horizontal')"
              aria-label="Orientation"
          /></label>
          <label class="ctrl"
            >Type
            <ruby-select
              [options]="typeOptions"
              [value]="type()"
              (valueChange)="type.set($event ?? 'multiple'); marked.set(marked().slice(0, 1))"
              aria-label="Type"
          /></label>
          <ruby-switch [(checked)]="tooltips">Tooltips</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-toolbar
            aria-label="Format"
            [surface]="surface()"
            [orientation]="orientation()"
            [tooltips]="tooltips()"
          >
            <ruby-toolbar-group
              [type]="type()"
              [disabled]="disabled()"
              [(value)]="marked"
              aria-label="Marks"
            >
              @for (t of marks; track t.value) {
                <button
                  [rubyToolbarToggle]="t.value"
                  iconOnly
                  [icon]="t.icon"
                  [aria-label]="t.label"
                ></button>
              }
            </ruby-toolbar-group>
          </ruby-toolbar>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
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
  protected readonly surfaceOptions = pickOptions<RubyBarSurface>(['well', 'none']);
  protected readonly orientationOptions = pickOptions<'horizontal' | 'vertical'>([
    'horizontal',
    'vertical',
  ]);
  protected readonly tooltips = signal(false);
  protected readonly type = signal<RubyToolbarGroupType>('multiple');
  protected readonly typeOptions = pickOptions<RubyToolbarGroupType>(['single', 'multiple']);
  protected readonly disabled = signal(false);
  protected readonly bold = rubyBold;
  protected readonly italic = rubyItalic;
  protected readonly underline = rubyUnderline;
  protected readonly link = rubyLink;
  protected readonly code = rubyCode;
}
