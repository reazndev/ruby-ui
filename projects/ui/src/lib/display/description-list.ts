import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';

import { RubyShape } from '../foundations/shape/shape';

/**
 * - `rows`: label on the left, value on the right, hairlines between rows. Settings and details.
 * - `tiles`: label above value in responsive columns. Summaries.
 */
export type RubyDescriptionLayout = 'rows' | 'tiles';

/**
 * - `well`: the list sits in its own −1 well. Default.
 * - `none`: no surface, for a list inside a card, section or panel that already has one.
 */
export type RubyDescriptionSurface = 'well' | 'none';

/**
 * Label and value pairs. Group each pair in a `div`; they are projected into the inner `<dl>`.
 * The well is drawn on the host, so the shape engine's `<svg>` never lands inside the `<dl>`.
 *
 *   <ruby-description-list>
 *     <div><dt>Plan</dt><dd>Pro</dd></div>
 *     <div><dt>Seats</dt><dd>12</dd></div>
 *   </ruby-description-list>
 *
 *   <ruby-card><ruby-description-list layout="tiles" surface="none">…</ruby-description-list></ruby-card>
 */
@Component({
  selector: 'ruby-description-list',
  template: '<dl class="ruby-dl-pairs"><ng-content /></dl>',
  hostDirectives: [RubyShape],
  host: {
    class: 'ruby-dl',
    '[attr.data-layout]': 'layout()',
    '[attr.data-surface]': 'surface()',
    '[attr.data-layer]': 'surface() === "well" ? -1 : null',
  },
  styles: `
    /* Public knobs (docs/restyling.md): --ruby-description-list-padding, -radius, -font-size. Each is
       only read, with today's value as the fallback, so an unset knob changes nothing. */
    .ruby-dl {
      display: block;
      box-sizing: border-box;
      container-type: inline-size;
      border-radius: var(--ruby-description-list-radius, var(--r-card));
    }
    .ruby-dl[data-surface='well'] {
      padding: 4px var(--ruby-description-list-padding, 16px);
    }
    .ruby-dl[data-surface='well'][data-layout='tiles'] {
      padding: var(--ruby-description-list-padding, 16px);
    }
    .ruby-dl-pairs {
      position: relative;
      margin: 0;
    }
    .ruby-dl dt {
      font-size: 13px;
      color: var(--fg-3);
    }
    .ruby-dl dd {
      margin: 0;
      min-width: 0;
      font-size: var(--ruby-description-list-font-size, 14px);
      color: var(--fg);
      font-variant-numeric: tabular-nums;
    }

    .ruby-dl[data-layout='rows'] .ruby-dl-pairs > div {
      display: grid;
      grid-template-columns: minmax(96px, 2fr) minmax(0, 3fr);
      gap: 4px 16px;
      align-items: baseline;
      padding: 11px 0;
    }
    .ruby-dl[data-layout='rows'] .ruby-dl-pairs > div + div {
      border-top: 1px solid var(--row-line);
    }
    .ruby-dl[data-layout='rows'] dd {
      text-align: right;
      overflow-wrap: anywhere;
    }
    @container (max-width: 300px) {
      .ruby-dl[data-layout='rows'] .ruby-dl-pairs > div {
        grid-template-columns: minmax(0, 1fr);
      }
      .ruby-dl[data-layout='rows'] dd {
        text-align: left;
      }
    }

    .ruby-dl[data-layout='tiles'] .ruby-dl-pairs {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(140px, 100%), 1fr));
      gap: 18px 24px;
    }
    .ruby-dl[data-layout='tiles'] .ruby-dl-pairs > div {
      display: grid;
      gap: 4px;
      align-content: start;
    }
    .ruby-dl[data-layout='tiles'] dd {
      font-size: var(--ruby-description-list-font-size, 18px);
      font-weight: 600;
      letter-spacing: -0.01em;
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyDescriptionList {
  readonly layout = input<RubyDescriptionLayout>('rows');
  readonly surface = input<RubyDescriptionSurface>('well');
}
