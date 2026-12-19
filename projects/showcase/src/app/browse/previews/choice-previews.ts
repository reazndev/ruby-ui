import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RubyCheckbox,
  RubyRangeSlider,
  RubySegmented,
  RubySlider,
  RubyToggle,
  RubyToggleGroup,
} from '@reazndev/ruby-ui/choice';
import {
  rubyAlignCenter,
  rubyAlignLeft,
  rubyAlignRight,
  rubyBold,
  RubyIcon,
  rubyItalic,
  rubyUnderline,
} from '@reazndev/ruby-ui/icons';
import { previewLoop } from '@showcase/browse/preview';

/** Files get checked one by one; the parent goes from empty to mixed to full. */
@Component({
  selector: 'sc-checkbox-preview',
  imports: [RubyCheckbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-checkbox
      [checked]="all()"
      [indeterminate]="some()"
      (checkedChange)="pick($event)"
      >All files</ruby-checkbox
    >
    @for (file of files; track file; let i = $index) {
      <ruby-checkbox
        class="child"
        [checked]="picked()[i]"
        (checkedChange)="pick($event, i)"
        >{{ file }}</ruby-checkbox
      >
    }
  `,
  styles: ':host { display: grid; gap: 10px; } .child { margin-left: 26px; }',
})
export class CheckboxPreview {
  protected readonly files = ['app.ts', 'styles.scss', 'README.md'];
  protected readonly picked = signal([false, false, false]);
  protected readonly all = computed(() => this.picked().every(Boolean));
  protected readonly some = computed(() => !this.all() && this.picked().some(Boolean));

  constructor() {
    previewLoop([
      () => this.picked.set([false, false, false]),
      () => this.picked.set([true, false, false]),
      () => this.picked.set([true, false, true]),
      () => this.picked.set([true, true, true]),
    ]);
  }

  protected pick(checked: boolean, index?: number): void {
    this.picked.update((files) =>
      files.map((value, i) => (index === undefined || index === i ? checked : value)),
    );
  }
}

/** The thumb springs between ranges. */
@Component({
  selector: 'sc-segmented-preview',
  imports: [RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-segmented
      [(value)]="range"
      aria-label="Range"
    >
      @for (r of ranges; track r) {
        <button [rubyToggle]="r">{{ r }}</button>
      }
    </ruby-segmented>
  `,
})
export class SegmentedPreview {
  protected readonly ranges = ['Day', 'Week', 'Month', 'Year'];
  protected readonly range = signal<string | null>('Week');

  constructor() {
    previewLoop(['Week', 'Month', 'Day', 'Year'].map((r) => () => this.range.set(r)));
  }
}

/** Formatting toggles switch on and off; the alignment run moves its pick. */
@Component({
  selector: 'sc-toggle-group-preview',
  imports: [RubyToggleGroup, RubyToggle, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-toggle-group
      [(value)]="format"
      aria-label="Format"
    >
      @for (m of marks; track m.value) {
        <button
          [rubyToggle]="m.value"
          [attr.aria-label]="m.value"
          ><ruby-icon [icon]="m.icon"
        /></button>
      }
    </ruby-toggle-group>
    <ruby-toggle-group
      [(value)]="align"
      aria-label="Align"
    >
      @for (a of aligns; track a.value) {
        <button
          [rubyToggle]="a.value"
          [attr.aria-label]="a.value"
          ><ruby-icon [icon]="a.icon"
        /></button>
      }
    </ruby-toggle-group>
  `,
  styles: ':host { display: grid; justify-items: center; gap: 12px; }',
})
export class ToggleGroupPreview {
  protected readonly marks = [
    { value: 'bold', icon: rubyBold },
    { value: 'italic', icon: rubyItalic },
    { value: 'underline', icon: rubyUnderline },
  ];
  protected readonly aligns = [
    { value: 'left', icon: rubyAlignLeft },
    { value: 'center', icon: rubyAlignCenter },
    { value: 'right', icon: rubyAlignRight },
  ];
  protected readonly format = signal(['bold']);
  protected readonly align = signal(['left']);

  constructor() {
    previewLoop([
      () => this.format.set(['bold']),
      () => this.format.set(['bold', 'italic']),
      () => this.align.set(['center']),
      () => this.format.set(['bold', 'italic', 'underline']),
      () => this.align.set(['right']),
      () => {
        this.format.set(['italic']);
        this.align.set(['left']);
      },
    ]);
  }
}

/** A volume sweeps and a price range narrows. */
@Component({
  selector: 'sc-slider-preview',
  imports: [RubySlider, RubyRangeSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-slider
      [(value)]="volume"
      label="Volume"
    />
    <ruby-range-slider
      [(value)]="price"
      label="Price"
    />
  `,
  styles: ':host { display: grid; gap: 20px; width: min(100%, 240px); }',
})
export class SliderPreview {
  protected readonly volume = signal(30);
  protected readonly price = signal<[number, number]>([20, 70]);

  constructor() {
    previewLoop([
      () => {
        this.volume.set(30);
        this.price.set([20, 70]);
      },
      () => this.volume.set(80),
      () => this.price.set([40, 55]),
      () => this.volume.set(55),
      () => this.price.set([10, 90]),
    ]);
  }
}
