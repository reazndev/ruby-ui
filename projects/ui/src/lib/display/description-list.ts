import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { RuShape } from '../foundations/shape/shape';

/**
 * - `rows`: label on the left, value on the right, hairlines between rows. Settings and details.
 * - `tiles`: label above value in responsive columns. Summaries.
 */
export type RuDescriptionLayout = 'rows' | 'tiles';

/**
 * - `well`: the list sits in its own −1 well. Default.
 * - `none`: no surface, for a list inside a card, section or panel that already has one.
 */
export type RuDescriptionSurface = 'well' | 'none';

/**
 * Label and value pairs. Group each pair in a `div`; they are projected into the inner `<dl>`.
 * The well is drawn on the host, so the shape engine's `<svg>` never lands inside the `<dl>`.
 *
 *   <ru-description-list>
 *     <div><dt>Plan</dt><dd>Pro</dd></div>
 *     <div><dt>Seats</dt><dd>12</dd></div>
 *   </ru-description-list>
 *
 *   <ru-card><ru-description-list layout="tiles" surface="none">…</ru-description-list></ru-card>
 */
@Component({
  selector: 'ru-description-list',
  template: '<dl class="ru-dl-pairs"><ng-content /></dl>',
  hostDirectives: [RuShape],
  host: {
    class: 'ru-dl',
    '[attr.data-layout]': 'layout()',
    '[attr.data-surface]': 'surface()',
    '[attr.data-layer]': 'surface() === "well" ? -1 : null',
  },
  styles: `
    .ru-dl { display: block; box-sizing: border-box; container-type: inline-size; border-radius: var(--r-card); }
    .ru-dl[data-surface='well'] { padding: 4px 16px; }
    .ru-dl[data-surface='well'][data-layout='tiles'] { padding: 16px; }
    .ru-dl-pairs { position: relative; margin: 0; }
    .ru-dl dt { font-size: 13px; color: var(--fg-3); }
    .ru-dl dd { margin: 0; min-width: 0; font-size: 14px; color: var(--fg); font-variant-numeric: tabular-nums; }

    .ru-dl[data-layout='rows'] .ru-dl-pairs > div {
      display: grid;
      grid-template-columns: minmax(96px, 2fr) minmax(0, 3fr);
      gap: 4px 16px;
      align-items: baseline;
      padding: 11px 0;
    }
    .ru-dl[data-layout='rows'] .ru-dl-pairs > div + div { border-top: 1px solid var(--row-line); }
    .ru-dl[data-layout='rows'] dd { text-align: right; overflow-wrap: anywhere; }
    @container (max-width: 300px) {
      .ru-dl[data-layout='rows'] .ru-dl-pairs > div { grid-template-columns: minmax(0, 1fr); }
      .ru-dl[data-layout='rows'] dd { text-align: left; }
    }

    .ru-dl[data-layout='tiles'] .ru-dl-pairs {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(140px, 100%), 1fr));
      gap: 18px 24px;
    }
    .ru-dl[data-layout='tiles'] .ru-dl-pairs > div { display: grid; gap: 4px; align-content: start; }
    .ru-dl[data-layout='tiles'] dd { font-size: 18px; font-weight: 600; letter-spacing: -0.01em; }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuDescriptionList {
  readonly layout = input<RuDescriptionLayout>('rows');
  readonly surface = input<RuDescriptionSurface>('well');
}
