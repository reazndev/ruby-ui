import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/**
 * A page section: heading, optional description and content. Type and spacing only.
 * `layout="aside"` puts the heading in a left column on wide containers and stacks it on narrow
 * ones. `size="sm"` is the smaller group type for sections inside a page section (settings groups).
 * CSS: `--sec-gap` is the space between the heading and the content.
 *
 *   <ru-section heading="Billing" description="Plan, seats and invoices.">…</ru-section>
 *   <ru-section heading="Notifications" size="sm" layout="aside">…</ru-section>
 */
@Component({
  selector: 'ru-section',
  template: `
    <div class="ru-section-inner">
      <header class="ru-section-head">
        <h2>{{ heading() }}</h2>
        @if (description()) {
          <p>{{ description() }}</p>
        }
      </header>
      <div class="ru-section-body"><ng-content /></div>
    </div>
  `,
  host: { class: 'ru-section', '[attr.data-layout]': 'layout()', '[attr.data-size]': 'size()' },
  styles: `
    .ru-section { display: block; container-type: inline-size; --sec-gap: calc(var(--space-6, 24px) * var(--density, 1)); }
    .ru-section-head { display: grid; gap: 6px; align-content: start; }
    .ru-section-head h2 { margin: 0; font-size: 22px; font-weight: 650; letter-spacing: -0.015em; color: var(--fg); }
    .ru-section-head p { margin: 0; max-width: 60ch; font-size: 14px; line-height: 1.45; color: var(--fg-2); }
    .ru-section-body { min-width: 0; margin-top: var(--sec-gap); }

    .ru-section[data-layout='aside'] .ru-section-head h2 { font-size: 16px; letter-spacing: -0.01em; }
    .ru-section[data-layout='aside'] .ru-section-head p { font-size: 13px; }
    @container (min-width: 720px) {
      .ru-section[data-layout='aside'] > .ru-section-inner {
        display: grid;
        grid-template-columns: minmax(180px, 1fr) minmax(0, 2.4fr);
        gap: calc(var(--space-7, 32px) * var(--density, 1));
      }
      .ru-section[data-layout='aside'] .ru-section-body { margin-top: 0; }
    }

    .ru-section[data-size='sm'] { --sec-gap: calc(var(--space-4, 12px) * var(--density, 1)); }
    .ru-section[data-size='sm'] .ru-section-head { gap: 4px; }
    .ru-section[data-size='sm'] .ru-section-head h2 { font-size: 15px; line-height: 1.3; letter-spacing: -0.01em; }
    .ru-section[data-size='sm'] .ru-section-head p { max-width: 52ch; font-size: 13px; }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuSection {
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly layout = input<'stacked' | 'aside'>('stacked');
  readonly size = input<'md' | 'sm'>('md');
}
