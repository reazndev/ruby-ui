import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';

/**
 * A page section: heading, optional description and content. Type and spacing only.
 * `layout="aside"` puts the heading in a left column on wide containers and stacks it on narrow
 * ones. `size="sm"` is the smaller group type for sections inside a page section (settings groups).
 * CSS: `--sec-gap` is the space between the heading and the content.
 *
 *   <ruby-section heading="Billing" description="Plan, seats and invoices.">…</ruby-section>
 *   <ruby-section heading="Notifications" size="sm" layout="aside">…</ruby-section>
 */
@Component({
  selector: 'ruby-section',
  template: `
    <div class="ruby-section-inner">
      <header class="ruby-section-head">
        <h2>{{ heading() }}</h2>
        @if (description()) {
          <p>{{ description() }}</p>
        }
      </header>
      <div class="ruby-section-body"><ng-content /></div>
    </div>
  `,
  host: { class: 'ruby-section', '[attr.data-layout]': 'layout()', '[attr.data-size]': 'size()' },
  styles: `
    /* Public knobs (docs/restyling.md): --ruby-section-gap, --ruby-section-title-font-size. Each is
       only read, with today's value as the fallback, so an unset knob changes nothing. */
    .ruby-section {
      display: block;
      container-type: inline-size;
      --sec-gap: var(--ruby-section-gap, calc(var(--space-6, 24px) * var(--density, 1)));
    }
    .ruby-section-head {
      display: grid;
      gap: 6px;
      align-content: start;
    }
    .ruby-section-head h2 {
      margin: 0;
      font-size: var(--ruby-section-title-font-size, 22px);
      font-weight: 650;
      letter-spacing: -0.015em;
      color: var(--fg);
    }
    .ruby-section-head p {
      margin: 0;
      max-width: 60ch;
      font-size: 14px;
      line-height: 1.45;
      color: var(--fg-2);
    }
    .ruby-section-body {
      min-width: 0;
      margin-top: var(--sec-gap);
    }

    .ruby-section[data-layout='aside'] .ruby-section-head h2 {
      font-size: var(--ruby-section-title-font-size, 16px);
      letter-spacing: -0.01em;
    }
    .ruby-section[data-layout='aside'] .ruby-section-head p {
      font-size: 13px;
    }
    @container (min-width: 720px) {
      .ruby-section[data-layout='aside'] > .ruby-section-inner {
        display: grid;
        grid-template-columns: minmax(180px, 1fr) minmax(0, 2.4fr);
        gap: calc(var(--space-7, 32px) * var(--density, 1));
      }
      .ruby-section[data-layout='aside'] .ruby-section-body {
        margin-top: 0;
      }
    }

    .ruby-section[data-size='sm'] {
      --sec-gap: var(--ruby-section-gap, calc(var(--space-4, 12px) * var(--density, 1)));
    }
    .ruby-section[data-size='sm'] .ruby-section-head {
      gap: 4px;
    }
    .ruby-section[data-size='sm'] .ruby-section-head h2 {
      font-size: var(--ruby-section-title-font-size, 15px);
      line-height: 1.3;
      letter-spacing: -0.01em;
    }
    .ruby-section[data-size='sm'] .ruby-section-head p {
      max-width: 52ch;
      font-size: 13px;
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubySection {
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly layout = input<'stacked' | 'aside'>('stacked');
  readonly size = input<'md' | 'sm'>('md');
}
