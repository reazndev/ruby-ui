import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input } from '@angular/core';

/**
 * What a page or panel shows when it has nothing to show: empty, failed to load, or not found.
 * One line and one action (projected), left-aligned on one row when they fit.
 *
 *   <ru-state-view heading="No issues yet">
 *     <button ruButton size="sm" [icon]="ruPlus">New issue</button>
 *   </ru-state-view>
 *
 * `code` turns it into a whole page: the code in large type, centred above the line and the
 * action, as a 404 shows it. `alert` makes the line an alert for screen readers (use it for errors).
 *
 *   <ru-state-view code="404" heading="This page doesn’t exist">…</ru-state-view>
 */
@Component({
  selector: 'ru-state-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-state', '[attr.data-page]': 'code() ? "" : null' },
  template: `
    <div class="ru-state-stack">
      @if (code()) {
        <span class="ru-state-code">{{ code() }}</span>
      }
      <p class="ru-state-line" [attr.role]="alert() ? 'alert' : null">{{ heading() }}</p>
      <div class="ru-state-action"><ng-content /></div>
    </div>
  `,
  styleUrl: './state-view.scss',
})
export class RuStateView {
  readonly heading = input.required<string>();
  /** A status code shown large above the line, e.g. `404`. */
  readonly code = input<string>('');
  readonly alert = input(false, { transform: booleanAttribute });
}
