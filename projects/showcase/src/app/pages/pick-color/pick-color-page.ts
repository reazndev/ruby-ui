import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyColorPicker, type RubyColorPickerLook, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import {
  ALIGN_OPTIONS,
  placementOf,
  type ScAlign,
  type ScSide,
  SIDE_OPTIONS,
} from '@showcase/kit/placement';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

/** A short brand set, to show the `swatches` input. */
const BRAND = ['#a50f18', '#161513', '#eceae6', '#d97706'];

@Component({
  selector: 'sc-pick-color-page',
  imports: [SC_KIT, RubyColorPicker, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Color picker"
      lede="Area, hue, hex and swatches."
    >
      <sc-versions>
        <sc-version
          name="popover"
          label="Swatch popover, default"
        >
          <ruby-color-picker [(value)]="popover" />
        </sc-version>
        <sc-version
          name="inline"
          label="Inline card"
        >
          <ruby-color-picker
            look="inline"
            [(value)]="inline"
          />
        </sc-version>
      </sc-versions>

      <sc-section title="Swatches first">
        <ng-container *rubyLazy>
          <ruby-color-picker
            look="swatches"
            [(value)]="swatches"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Brand swatches">
        <ng-container *rubyLazy>
          <ruby-color-picker
            [swatches]="brandSwatches"
            [(value)]="brand"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          placement: placement(),
          look: look(),
          readonly: readonly(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Side
            <ruby-select
              [options]="sides"
              [value]="side()"
              (valueChange)="side.set($event ?? 'bottom')"
              aria-label="Side"
          /></label>
          <label class="ctrl"
            >Align
            <ruby-select
              [options]="aligns"
              [value]="align()"
              (valueChange)="align.set($event ?? 'start')"
              aria-label="Align"
          /></label>
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'popover')"
              aria-label="Look"
          /></label>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-color-picker
            [placement]="placement()"
            [look]="look()"
            [readonly]="readonly()"
            [(value)]="tweaked"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickColorPage {
  protected readonly sides = SIDE_OPTIONS;
  protected readonly side = signal<ScSide>('bottom');
  protected readonly aligns = ALIGN_OPTIONS;
  protected readonly align = signal<ScAlign>('start');
  protected readonly placement = computed(() => placementOf(this.side(), this.align()));
  protected readonly popover = signal('#a50f18');
  protected readonly inline = signal('#0d9488');
  protected readonly swatches = signal('#4f46e5');

  protected readonly tweaked = signal('#a50f18');
  protected readonly look = signal<RubyColorPickerLook>('popover');
  protected readonly readonly = signal(false);
  protected readonly lookOptions = pickOptions<RubyColorPickerLook>([
    'popover',
    'inline',
    'swatches',
  ]);
  protected readonly brand = signal('#a50f18');
  protected readonly brandSwatches = BRAND;
}
