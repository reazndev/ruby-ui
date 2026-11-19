import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation, booleanAttribute, input } from '@angular/core';
import { RuShape } from '../../foundations/shape';

/**
 * - `art`: the art slot (a dot-matrix icon, loader or text) above one centred line and the action.
 * - `ascii`: a terminal: ASCII art (`ru-ascii-drawing`) and the line left-aligned in a −2 well.
 * - `quiet`: no art; one left-aligned line and the action, for panels and secondary views.
 */
export type RuStateLook = 'art' | 'ascii' | 'quiet';

/** The illustration slot of `ru-state-view`. */
@Directive({ selector: '[ruStateArt]', host: { class: 'ru-state-art', 'aria-hidden': 'true' } })
export class RuStateArt {}

/**
 * What a page or panel shows when it has nothing to show: empty, failed to load, or not found.
 * One art slot, one line, one action.
 *
 *   <ru-state-view heading="No issues yet">
 *     <ru-dot-icon ruStateArt name="mail" />
 *     <button ruButton variant="primary">New issue</button>
 *   </ru-state-view>
 *
 * `alert` makes the line an alert for screen readers (use it for errors).
 */
@Component({
  selector: 'ru-state-view',
  imports: [RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-state', '[attr.data-look]': 'look()' },
  template: `
    <div class="ru-state-stack" ruShape [attr.data-layer]="look() === 'ascii' ? -2 : null">
      @if (look() !== 'quiet') {
        <ng-content select="[ruStateArt]" />
      }
      <p class="ru-state-line" [attr.role]="alert() ? 'alert' : null">{{ heading() }}</p>
      <div class="ru-state-action"><ng-content /></div>
    </div>
  `,
  styleUrl: './state-view.scss',
})
export class RuStateView {
  readonly heading = input.required<string>();
  readonly look = input<RuStateLook>('art');
  readonly alert = input(false, { transform: booleanAttribute });
}

export const RU_STATE_VIEW = [RuStateView, RuStateArt] as const;
