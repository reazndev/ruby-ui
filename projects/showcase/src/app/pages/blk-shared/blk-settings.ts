import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { RuBlockAlign, RuBlockLayout, RuSegmented, RuToggle } from '@reazndev/ruby-ui';

/** The shared heading inputs of every block, as switches above a block page's demos. */
@Component({
  selector: 'sc-block-settings',
  imports: [RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (layouts()) {
      <ru-segmented [value]="layout()" (valueChange)="layout.set($event ?? 'stacked')" aria-label="Heading layout">
        <button ruToggle="stacked">Stacked</button>
        <button ruToggle="aside">Aside</button>
      </ru-segmented>
    }
    @if (alignable()) {
      <ru-segmented [value]="align()" (valueChange)="align.set($event ?? 'center')" aria-label="Heading alignment">
        <button ruToggle="center">Center</button>
        <button ruToggle="start">Start</button>
      </ru-segmented>
    }
  `,
  styles: `
    :host { display: flex; flex-wrap: wrap; gap: 8px; }
  `,
})
export class ScBlockSettings {
  readonly layout = model<RuBlockLayout>('stacked');
  readonly align = model<RuBlockAlign>('center');
  /** Footers always start, so their page hides the alignment switch. */
  readonly alignable = input(true);
  /** The hero has no heading column, so its page hides the layout switch. */
  readonly layouts = input(true);
}
