import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, numberAttribute } from '@angular/core';
import { RuSlidingNumber } from '../effects/sliding-number';

/** Status colors from the theme, plus neutral gray and the ruby accent. */
export type RuTone = 'neutral' | 'accent' | 'success' | 'warning' | 'info' | 'danger';

/** Tone → CSS custom properties, shared by badges and chips. Neutral and accent map to gray and ruby. */
export const RU_TONE_STYLES = `
  [data-tone] { --t-solid: var(--gray-700); --t-fg: var(--fg-2); --t-bg: var(--gray-200); --t-on: var(--gray-on); }
  [data-tone='accent'] { --t-solid: var(--ruby-700); --t-fg: var(--ruby-900); --t-bg: var(--ruby-200); --t-on: var(--ruby-on); }
  [data-tone='success'] { --t-solid: var(--success); --t-fg: var(--success-fg); --t-bg: var(--success-bg); --t-on: var(--success-on); }
  [data-tone='warning'] { --t-solid: var(--warning); --t-fg: var(--warning-fg); --t-bg: var(--warning-bg); --t-on: var(--warning-on); }
  [data-tone='info'] { --t-solid: var(--info); --t-fg: var(--info-fg); --t-bg: var(--info-bg); --t-on: var(--info-on); }
  [data-tone='danger'] { --t-solid: var(--danger); --t-fg: var(--danger-fg); --t-bg: var(--danger-bg); --t-on: var(--danger-on); }
`;

/**
 * A small raised pill for a count or status, with a gradient cap and top highlight. Counts roll with
 * the sliding number; above `max` they show `max+`.
 *
 *   <ru-badge [count]="unread()" tone="accent" />
 *   <ru-badge tone="success">Live</ru-badge>
 */
@Component({
  selector: 'ru-badge',
  imports: [RuSlidingNumber],
  template: `
    @if (count() !== undefined) {
      <span class="ru-badge-count">
        <ru-sliding-number [value]="shown()" />
        @if (over()) {
          <span>+</span>
        }
      </span>
    }
    <span class="ru-badge-label"><ng-content /></span>
  `,
  host: { class: 'ru-badge', '[attr.data-tone]': 'tone()' },
  styles: [
    RU_TONE_STYLES,
    `
      .ru-badge {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        min-width: 20px;
        height: 20px;
        padding: 0 7px;
        border-radius: var(--r);
        font: 600 11px/1 var(--font);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        vertical-align: middle;
        background: linear-gradient(color-mix(in oklab, var(--t-solid), #fff calc(var(--grad) * 30%)), var(--t-solid));
        color: var(--t-on);
        box-shadow:
          inset 0 1px 0 rgb(255 255 255 / calc(0.3 * var(--hl))),
          inset 0 -1px 0 rgb(0 0 0 / calc(0.15 * var(--depth))),
          0 0 0 0.5px color-mix(in oklab, var(--t-solid), #000 30%),
          0 1px 2px rgb(var(--ink) / calc(0.18 * var(--depth)));
      }
      .ru-badge-count { display: inline-flex; }
      /* Trim to cap height so the capitals sit centred in the pill whatever ascent and descent the
         loaded font reports. Without it a fallback font (Figtree blocked) sits 1.5px high. */
      .ru-badge-label { text-box: trim-both cap alphabetic; }
      .ru-badge-label:empty { display: none; }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuBadge {
  readonly count = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined || v === null || v === '' ? undefined : numberAttribute(v, 0)),
  });
  readonly max = input(99, { transform: numberAttribute });
  readonly tone = input<RuTone>('neutral');

  protected readonly over = computed(() => (this.count() ?? 0) > this.max());
  protected readonly shown = computed(() => Math.min(this.count() ?? 0, this.max()));
}
