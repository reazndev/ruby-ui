import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';
import { RuButton, RuIconButton } from '../../actions';
import { RuLayer, RuShape } from '../../foundations/shape';
import { ruX } from '../../icons';
import { RuStatus } from '../status';

/** A status, or `loading` while a task runs. */
export type RuToastStatus = RuStatus | 'loading';

/**
 * The look of one toast, without the stack: a plain card with a heading, an optional line and an
 * optional action. `ru-toast` renders it inside the toaster; use it directly for a static preview.
 * `tint` washes the card in the status color, which is the only place the status shows.
 *
 *   <ru-toast-card status="success" heading="Deployed" body="main is live" />
 *   <ru-toast-card tint status="danger" heading="Build failed" body="2 errors in app.ts" />
 */
@Component({
  selector: 'ru-toast-card',
  imports: [RuShape, RuLayer, RuButton, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface" ruShape ruLayer="2">
      <b class="title">{{ heading() }}</b>
      @if (body()) {
        <span class="body">{{ body() }}</span>
      }
      @if (actionLabel(); as label) {
        <button ruButton size="sm" class="action" (click)="action.emit()">{{ label }}</button>
      }
    </div>
    @if (closable()) {
      <button ruIconButton round size="sm" variant="raised" class="close" [icon]="closeIcon" aria-label="Dismiss" (click)="dismiss.emit()"></button>
    }
  `,
  styleUrl: './toast-card.scss',
  host: {
    '[attr.data-status]': 'status()',
    '[attr.data-tint]': 'tint() ? "" : null',
  },
})
export class RuToastCard {
  readonly status = input<RuToastStatus>('neutral');
  readonly heading = input.required<string>();
  readonly body = input<string>();
  /** Washes the card in the status color: green, amber, blue or red, gray while loading. Neutral stays plain. */
  readonly tint = input(false, { transform: booleanAttribute });
  readonly actionLabel = input<string>();
  /** Shows a dismiss button in the top-right corner on hover and keyboard focus. */
  readonly closable = input(false, { transform: booleanAttribute });

  readonly action = output<void>();
  readonly dismiss = output<void>();

  protected readonly closeIcon = ruX;
}
