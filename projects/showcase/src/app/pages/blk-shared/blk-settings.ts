import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { type RubyBlockAlign, type RubyBlockLayout } from '@reazndev/ruby-ui/blocks';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';

/** The shared heading inputs of every block, as switches above a block page's demos. */
@Component({
  selector: 'sc-block-settings',
  imports: [RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (layouts()) {
      <ruby-segmented
        [value]="layout()"
        (valueChange)="layout.set($event ?? 'stacked')"
        aria-label="Heading layout"
      >
        <button rubyToggle="stacked">Stacked</button>
        <button rubyToggle="aside">Aside</button>
      </ruby-segmented>
    }
    @if (alignable()) {
      <ruby-segmented
        [value]="align()"
        (valueChange)="align.set($event ?? 'center')"
        aria-label="Heading alignment"
      >
        <button rubyToggle="center">Center</button>
        <button rubyToggle="start">Start</button>
      </ruby-segmented>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  `,
})
export class ScBlockSettings {
  readonly layout = model<RubyBlockLayout>('stacked');
  readonly align = model<RubyBlockAlign>('center');
  /** Footers always start, so their page hides the alignment switch. */
  readonly alignable = input(true);
  /** The hero has no heading column, so its page hides the layout switch. */
  readonly layouts = input(true);
}
