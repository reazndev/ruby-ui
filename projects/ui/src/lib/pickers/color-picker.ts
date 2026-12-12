import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  signal,
} from '@angular/core';
import {
  Color,
  NgpColorArea,
  NgpColorAreaThumb,
  NgpColorField,
  NgpColorPicker,
  NgpColorSlider,
  NgpColorSliderThumb,
  NgpColorSliderTrack,
  NgpColorSwatchPicker,
  NgpColorSwatchPickerItem,
} from 'ng-primitives/color';
import { RuField } from '../fields/field';
import { RuInteractive } from '../foundations/interactions/interactive';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon } from '../icons/icon';
import { ruPlus } from '../icons/icons';
import { RuPopover, RuPopoverTrigger } from '../overlays/popover';

/** Swatch values (data, not theme tokens): ruby and a spread of the palette's 700 steps. */
const SWATCHES = ['#a50f18', '#e03c1b', '#d97706', '#65a30d', '#0d9488', '#0284c7', '#4f46e5', '#9333ea', '#db2777', '#111827'];

/**
 * - `popover`: a swatch button that opens the full picker.
 * - `inline`: the full picker in a card.
 * - `swatches`: swatches first; the plus swatch unfolds the area and hue for a custom color.
 */
export type RuColorPickerLook = 'popover' | 'inline' | 'swatches';

const parse = (hex: string) => {
  try {
    return Color.parse(hex);
  } catch {
    return Color.parse('#000000');
  }
};

/**
 * A color picker on ng-primitives color: a saturation/brightness area, a hue slider, a hex field
 * and swatches. Area and slider take arrows (Shift for bigger steps) and drag; swatches are one tab
 * stop with arrow keys. `value` is a hex string.
 *
 *   <ru-color-picker [(value)]="tint" />
 *   <ru-color-picker look="inline" [(value)]="tint" [swatches]="brand" />
 */
@Component({
  selector: 'ru-color-picker',
  imports: [
    NgTemplateOutlet,
    NgpColorPicker,
    NgpColorArea,
    NgpColorAreaThumb,
    NgpColorSlider,
    NgpColorSliderTrack,
    NgpColorSliderThumb,
    NgpColorField,
    NgpColorSwatchPicker,
    NgpColorSwatchPickerItem,
    RuField,
    RuIcon,
    RuShape,
    RuLayer,
    RuInteractive,
    RuPopover,
    RuPopoverTrigger,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-color-picker', '[attr.data-look]': 'look()', '[style.--ru-color]': 'value()' },
  template: `
    <ng-template #panel>
      <!-- The popover portals the panel out of the host, so it sets the color variable itself. -->
      <div class="ru-color-panel" [style.--ru-color]="value()" ngpColorPicker [ngpColorPickerValue]="color()" (ngpColorPickerValueChange)="set($event)">
        <div class="ru-color-mixer" [attr.data-open]="look() !== 'swatches' || custom() ? '' : null" [inert]="look() === 'swatches' && !custom()">
          <div class="ru-color-mixer-clip">
            <div class="ru-color-area" ngpColorArea aria-label="Saturation and brightness">
              <span class="ru-color-thumb" ngpColorAreaThumb></span>
            </div>
            <div class="ru-color-slider" ngpColorSlider ngpColorSliderChannel="hue" aria-label="Hue">
              <div class="ru-color-track" ngpColorSliderTrack></div>
              <span class="ru-color-thumb" ngpColorSliderThumb></span>
            </div>
            <ru-field class="ru-color-hex">
              <span class="ru-color-dot" aria-hidden="true"></span>
              <input ngpColorField class="ru-input" aria-label="Hex color" spellcheck="false" (keydown.enter)="redrawField($event)" />
            </ru-field>
          </div>
        </div>
        <div class="ru-color-swatches" ngpColorSwatchPicker aria-label="Swatches">
          @for (c of swatchColors(); track c.hex) {
            <button type="button" class="ru-color-swatch" ruInteractive [ngpColorSwatchPickerItem]="c.color" [style.--swatch]="c.hex"></button>
          }
          @if (look() === 'swatches') {
            <button
              type="button"
              class="ru-color-swatch ru-color-custom"
              ruInteractive
              [attr.aria-expanded]="custom()"
              aria-label="Custom color"
              (click)="custom.set(!custom())"
            >
              <ru-icon [icon]="plus" />
            </button>
          }
        </div>
      </div>
    </ng-template>

    @if (look() === 'popover') {
      <button type="button" class="ru-color-trigger" ruShape ruInteractive ruLayer="-1" [attr.aria-label]="'Color ' + code().join('')" [ruPopoverTrigger]="pop" ruPopoverTriggerPlacement="bottom-start">
        <span class="ru-color-dot" aria-hidden="true"></span>
        <span class="ru-color-code" aria-hidden="true">@for (ch of code(); track $index) {<span>{{ ch }}</span>}</span>
      </button>
      <ng-template #pop>
        <ru-popover class="ru-color-pop"><ng-container [ngTemplateOutlet]="panel" /></ru-popover>
      </ng-template>
    } @else {
      <div class="ru-color-card" ruShape ruLayer="-1"><ng-container [ngTemplateOutlet]="panel" /></div>
    }
  `,
  styleUrl: './color-picker.scss',
})
export class RuColorPicker {
  readonly value = model('#a50f18');
  readonly look = input<RuColorPickerLook>('popover');
  readonly swatches = input<readonly string[]>(SWATCHES);

  protected readonly plus = ruPlus;
  private readonly injector = inject(Injector);
  protected readonly custom = signal(false);
  /**
   * The Color the parts edit. It keeps its own space (HSB while dragging), so hue survives a trip
   * through grey or black; a new hex from outside replaces it.
   */
  protected readonly color = linkedSignal<string, Color>({
    source: this.value,
    computation: (hex, prev) => (prev && hex === this.emitted ? prev.value : parse(hex)),
  });
  private emitted: string | null = null;
  /** The hex code, one character per cell, so it keeps one width while the color changes. */
  protected readonly code = computed(() => [...this.value().toUpperCase()]);
  protected readonly swatchColors = computed(() => this.swatches().map((hex) => ({ hex, color: parse(hex) })));

  /**
   * Enter commits the typed hex, but the field redraws before the picker's binding holds the new
   * color and, still focused, never redraws again; its blur would then commit the old hex. Draw
   * the committed color once the binding has caught up.
   */
  protected redrawField(event: Event): void {
    const field = event.target as HTMLInputElement;
    afterNextRender(() => (field.value = this.color().toHex()), { injector: this.injector });
  }

  protected set(color: Color): void {
    this.color.set(color);
    this.emitted = color.toHex();
    this.value.set(this.emitted);
  }
}
