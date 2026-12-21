import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  signal,
  ViewEncapsulation,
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
import type { NgpPlacement } from 'ng-primitives/portal';

import { provideValueAccessor, RubyFormControl } from '../choice/form-control';
import { RubyField } from '../fields/field';
import { dragFromTrack } from '../foundations/interactions/drag-from-track';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { withFallback } from '../foundations/with-fallback';
import { RubyIcon } from '../icons/icon';
import { rubyPlus } from '../icons/icons';
import { RubyPopover, RubyPopoverTrigger } from '../overlays/popover';
import { injectRubyLabels } from '../services/labels';

/** Swatch values (data, not theme tokens): ruby and a spread of the palette's 700 steps. */
const SWATCHES = [
  '#a50f18',
  '#e03c1b',
  '#d97706',
  '#65a30d',
  '#0d9488',
  '#0284c7',
  '#4f46e5',
  '#9333ea',
  '#db2777',
  '#111827',
];

/**
 * - `popover`: a swatch button that opens the full picker.
 * - `inline`: the full picker in a card.
 * - `swatches`: swatches first; the plus swatch unfolds the area and hue for a custom color.
 */
export type RubyColorPickerLook = 'popover' | 'inline' | 'swatches';

/** The value as `#rrggbb`, or null when it is not a color. */
const hexOf = (value: string) =>
  withFallback(
    () => Color.parse(value).toHex(),
    () => null,
  );

const parse = (hex: string) => {
  return withFallback(
    () => {
      return Color.parse(hex);
    },
    () => {
      return Color.parse('#000000');
    },
  );
};

/**
 * A color picker on ng-primitives color: a saturation/brightness area, a hue slider, a hex field
 * and swatches. Area and slider take arrows (Shift for bigger steps) and drag; swatches are one tab
 * stop with arrow keys. `value` is a hex string. `readonly` keeps every part focusable but ignores
 * drags, keys, typing and swatch picks.
 *
 *   <ruby-color-picker [(value)]="tint" />
 *   <ruby-color-picker look="inline" [(value)]="tint" [swatches]="brand" />
 */
@Component({
  selector: 'ruby-color-picker',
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
    RubyField,
    RubyIcon,
    RubyShape,
    RubyLayer,
    RubyInteractive,
    RubyPopover,
    RubyPopoverTrigger,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyColorPicker)],
  host: {
    class: 'ruby-color-picker',
    '[attr.data-look]': 'look()',
    '[style.--ruby-color]': 'color().toHex()',
  },
  template: `
    <ng-template #panel>
      <!-- The popover portals the panel out of the host, so it sets the color variable itself. -->
      <div
        class="ruby-color-panel"
        [style.--ruby-color]="color().toHex()"
        [inert]="isDisabled()"
        [attr.data-readonly]="readonly() ? '' : null"
        ngpColorPicker
        [ngpColorPickerValue]="color()"
        (ngpColorPickerValueChange)="set($event)"
      >
        <div
          class="ruby-color-mixer"
          [attr.data-open]="look() !== 'swatches' || custom() ? '' : null"
          [inert]="look() === 'swatches' && !custom()"
        >
          <div class="ruby-color-mixer-clip">
            <div
              class="ruby-color-area"
              dir="ltr"
              ngpColorArea
              [attr.aria-label]="labels.colorArea"
            >
              <span
                class="ruby-color-thumb"
                ngpColorAreaThumb
                [attr.aria-readonly]="readonly() || null"
              ></span>
            </div>
            <div
              class="ruby-color-slider"
              dir="ltr"
              ngpColorSlider
              ngpColorSliderChannel="hue"
              [attr.aria-label]="labels.hue"
            >
              <div
                class="ruby-color-track"
                ngpColorSliderTrack
                (pointerdown)="dragFromTrack($event)"
              ></div>
              <span
                class="ruby-color-thumb"
                ngpColorSliderThumb
                [attr.aria-readonly]="readonly() || null"
              ></span>
            </div>
            <ruby-field class="ruby-color-hex">
              <span
                class="ruby-color-dot"
                aria-hidden="true"
              ></span>
              <input
                ngpColorField
                class="ruby-input"
                [attr.aria-label]="labels.hexColor"
                [readOnly]="readonly()"
                spellcheck="false"
                (keydown.enter)="redrawField($event)"
              />
            </ruby-field>
          </div>
        </div>
        <div
          class="ruby-color-swatches"
          ngpColorSwatchPicker
          [attr.aria-label]="labels.swatches"
          [attr.aria-readonly]="readonly() || null"
        >
          @for (c of swatchColors(); track $index) {
            <button
              type="button"
              class="ruby-color-swatch"
              rubyInteractive
              [ngpColorSwatchPickerItem]="c.color"
              [attr.aria-label]="c.hex"
              [style.--swatch]="c.color.toHex()"
            ></button>
          }
          @if (look() === 'swatches') {
            <button
              type="button"
              class="ruby-color-swatch ruby-color-custom"
              rubyInteractive
              [attr.aria-expanded]="custom()"
              [attr.aria-label]="labels.customColor"
              (click)="custom.set(!custom())"
            >
              <ruby-icon [icon]="plus" />
            </button>
          }
        </div>
      </div>
    </ng-template>

    @if (look() === 'popover') {
      <button
        type="button"
        class="ruby-color-trigger"
        [disabled]="isDisabled()"
        rubyShape
        rubyInteractive
        rubyLayer="-1"
        [attr.aria-label]="labels.colorValue(code().join(''))"
        [rubyPopoverTrigger]="pop"
        [rubyPopoverTriggerPlacement]="placement()"
      >
        <span
          class="ruby-color-dot"
          aria-hidden="true"
        ></span>
        <span
          class="ruby-color-code"
          aria-hidden="true"
        >
          @for (ch of code(); track $index) {
            <span>{{ ch }}</span>
          }
        </span>
      </button>
      <ng-template #pop>
        <ruby-popover class="ruby-color-pop"
          ><ng-container [ngTemplateOutlet]="panel"
        /></ruby-popover>
      </ng-template>
    } @else {
      <div
        class="ruby-color-card"
        rubyShape
        rubyLayer="-1"
        ><ng-container [ngTemplateOutlet]="panel"
      /></div>
    }
  `,
  styleUrl: './color-picker.scss',
})
export class RubyColorPicker extends RubyFormControl<string> {
  protected readonly labels = injectRubyLabels();
  protected readonly empty = '#a50f18';
  readonly value = model<string>(this.empty);
  protected readonly control = this.value;
  readonly look = input<RubyColorPickerLook>('popover');
  /** Where the palette opens: a side, plus `-start` or `-end` to align it there (centred without). */
  readonly placement = input<NgpPlacement>('bottom-start');
  readonly swatches = input<readonly string[]>(SWATCHES);

  protected readonly plus = rubyPlus;
  protected readonly dragFromTrack = dragFromTrack;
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
  protected readonly code = computed(() => [...this.color().toHex().toUpperCase()]);
  protected readonly swatchColors = computed(() =>
    this.swatches().map((hex) => ({ hex, color: parse(hex) })),
  );

  /**
   * Enter commits the typed hex, but the field redraws before the picker's binding holds the new
   * color and, still focused, never redraws again; its blur would then commit the old hex. Draw
   * the committed color once the binding has caught up.
   */
  protected redrawField(event: Event): void {
    const field = requireElement(event.target, HTMLInputElement);
    afterNextRender(() => (field.value = this.color().toHex()), { injector: this.injector });
  }

  /**
   * The parts are controlled by `color`, so leaving it unset while read-only keeps every thumb,
   * swatch and the hex where the value puts them; focus and arrow keys still move between parts.
   */
  protected set(color: Color): void {
    if (this.isDisabled() || this.readonly()) {
      return;
    }
    const hex = color.toHex();
    const shown = this.color();
    // The hex field commits its text on every blur. Unchanged, it would only lose the hue of a grey.
    if (hex !== shown.toHex() || color.getColorSpace() !== 'rgb') {
      this.color.set(color.getChannelValue('alpha') < 1 ? Color.parse(hex) : color);
    }
    if (hex !== hexOf(this.value())) {
      this.emitted = hex;
      this.commit(hex);
    }
  }
}
