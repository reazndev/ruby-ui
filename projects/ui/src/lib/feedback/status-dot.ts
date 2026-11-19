import { ChangeDetectionStrategy, Component, booleanAttribute, inject, input } from '@angular/core';
import { RuMotion } from '../foundations/motion/motion';
import { RuStatus } from './status';

/**
 * - `halo`: a small bead; in progress, a ring breathes out from it.
 * - `ring`: a dot inside a tinted ring; in progress, an arc runs around the ring.
 * - `led`: a dot set in a recessed socket with a glow; in progress, the glow breathes.
 */
export type RuStatusDotVariant = 'halo' | 'ring' | 'led';

/**
 * A colored dot for states like online, building and failed. `pulse` marks work in progress.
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
    '[attr.data-variant]': 'variant()',
    '[attr.data-pulse]': 'pulse() && !motion.instant() ? "" : null',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() ?? null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
})
export class RuStatusDot {
  readonly status = input<RuStatus>('neutral');
  readonly variant = input<RuStatusDotVariant>('halo');
  /** Work in progress: the dot moves. */
  readonly pulse = input(false, { transform: booleanAttribute });
  readonly label = input<string>();

  protected readonly motion = inject(RuMotion);
}
