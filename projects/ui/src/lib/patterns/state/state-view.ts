import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input } from '@angular/core';

/**
 * What a page or panel shows when it has nothing to show: empty, failed to load, or not found.
 * One line and one action (projected), left-aligned on one row when they fit.
 *
 *   <ruby-state-view heading="No issues yet">
 *     <button rubyButton size="sm" [icon]="rubyPlus">New issue</button>
 *   </ruby-state-view>
 *
 * `code` turns it into a whole page: the code in large type, centred above the line and the
 * action, as a 404 shows it. `alert` makes the line an alert for screen readers (use it for errors).
 *
 *   <ruby-state-view code="404" heading="This page doesn’t exist">…</ruby-state-view>
 */
@Component({
  selector: 'ruby-state-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-state', '[attr.data-page]': 'code() ? "" : null' },
  template: `
    <div class="ruby-state-stack">
      @if (code()) {
        <span class="ruby-state-code">{{ code() }}</span>
      }
      <p class="ruby-state-line" [attr.role]="alert() ? 'alert' : null">{{ heading() }}</p>
      <div class="ruby-state-action"><ng-content /></div>
    </div>
  `,
  styleUrl: './state-view.scss',
})
export class RubyStateView {
  readonly heading = input.required<string>();
  /** A status code shown large above the line, e.g. `404`. */
  readonly code = input<string>('');
  readonly alert = input(false, { transform: booleanAttribute });
}
