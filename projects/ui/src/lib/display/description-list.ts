import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/**
 * - `rows`: label on the left, value on the right, hairlines between rows. Settings and details.
 * - `tiles`: label above value in responsive columns. Summaries.
 */
export type RuDescriptionLayout = 'rows' | 'tiles';

/**
 * Label and value pairs. Group each pair in a `div` (valid HTML inside `dl`).
 *
 *   <dl ruDescriptionList>
 *     <div><dt>Plan</dt><dd>Pro</dd></div>
 *     <div><dt>Seats</dt><dd>12</dd></div>
 *   </dl>
 */
@Component({
  selector: 'dl[ruDescriptionList]',
  template: '<ng-content />',
  host: { class: 'ru-dl', '[attr.data-layout]': 'layout()' },
  styles: `
    .ru-dl { margin: 0; container-type: inline-size; }
    .ru-dl dt { font-size: 13px; color: var(--fg-3); }
    .ru-dl dd { margin: 0; min-width: 0; font-size: 14px; color: var(--fg); font-variant-numeric: tabular-nums; }

    .ru-dl[data-layout='rows'] > div {
      display: grid;
      grid-template-columns: minmax(96px, 2fr) minmax(0, 3fr);
      gap: 4px 16px;
      align-items: baseline;
      padding: 11px 0;
    }
    .ru-dl[data-layout='rows'] > div + div { border-top: 1px solid var(--row-line); }
    .ru-dl[data-layout='rows'] dd { text-align: right; overflow-wrap: anywhere; }
    @container (max-width: 300px) {
      .ru-dl[data-layout='rows'] > div { grid-template-columns: minmax(0, 1fr); }
      .ru-dl[data-layout='rows'] dd { text-align: left; }
    }

    .ru-dl[data-layout='tiles'] {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(140px, 100%), 1fr));
      gap: 18px 24px;
    }
    .ru-dl[data-layout='tiles'] > div { display: grid; gap: 4px; align-content: start; }
    .ru-dl[data-layout='tiles'] dd { font-size: 18px; font-weight: 600; letter-spacing: -0.01em; }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuDescriptionList {
  readonly layout = input<RuDescriptionLayout>('rows');
}
