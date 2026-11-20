import { ChangeDetectionStrategy, Component, booleanAttribute, inject, input } from '@angular/core';
import { RuMotion } from '../foundations/motion/motion';
import { RuStatus } from './status';

/**
 * A colored dot inside a tinted ring, for states like online, building and failed. `pulse` marks
 * work in progress: an arc runs around the ring.
 * Decorative next to a text label; give it `label` when it stands alone. Still at Instant.
 *
 *   <ru-status-dot status="success" /> Ready
 *   <ru-status-dot status="warning" pulse label="Building" />
 */
@Component({
  selector: 'ru-status-dot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="dot"></span>`,
  styleUrl: './status-dot.scss',
  host: {
    '[attr.data-status]': 'status()',
    '[attr.data-pulse]': 'pulse() && !motion.instant() ? "" : null',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() ?? null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
})
export class RuStatusDot {
  readonly status = input<RuStatus>('neutral');
  /** Work in progress: the dot moves. */
  readonly pulse = input(false, { transform: booleanAttribute });
  readonly label = input<string>();

  protected readonly motion = inject(RuMotion);
}
