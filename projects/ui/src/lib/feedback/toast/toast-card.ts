import { ChangeDetectionStrategy, Component, ElementRef, booleanAttribute, computed, input, output, viewChild } from '@angular/core';
import { RuButton, RuIconButton } from '../../actions';
import { RuLayer, RuShape } from '../../foundations/shape';
import { RuIcon, ruCircleAlert, ruX } from '../../icons';
import { spinWhile } from '../spin';
import { RU_STATUS_ICON, RuStatus } from '../status';

/** A status, or `loading` while a task runs. */
export type RuToastStatus = RuStatus | 'loading';

/**
 * The look of one toast, without the stack: a pill with a small status glyph, one line of text and
 * an optional action. `ru-toast` renders it inside the toaster; use it directly for a static
 * preview. The glyph morphs when the status changes, and spins while loading.
 *
 *   <ru-toast-card status="success" heading="Link copied" />
 *   <ru-toast-card heading="Block deleted" actionLabel="Undo" closable />
 */
@Component({
  selector: 'ru-toast-card',
  imports: [RuShape, RuLayer, RuIcon, RuButton, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface" ruShape ruLayer="2">
      <ru-icon #glyph class="glyph" [icon]="glyphIcon()" aria-hidden="true" />
      <span class="text">{{ heading() }}</span>
      @if (actionLabel(); as label) {
        <button ruButton size="sm" class="action" (click)="action.emit()">{{ label }}</button>
      }
      @if (closable()) {
        <button ruIconButton round size="sm" class="close" [icon]="closeIcon" aria-label="Dismiss" (click)="dismiss.emit()"></button>
      }
    </div>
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
  /** Washes the card in the status color: green, amber, blue or red, gray while loading. Neutral stays plain. */
  readonly tint = input(false, { transform: booleanAttribute });
  readonly actionLabel = input<string>();
  /** Shows a dismiss button at the end of the pill on hover and keyboard focus. */
  readonly closable = input(false, { transform: booleanAttribute });

  readonly action = output<void>();
  readonly dismiss = output<void>();

  protected readonly closeIcon = ruX;
  // The shared danger glyph is an x, which would read as a second dismiss button next to ours.
  protected readonly glyphIcon = computed(() => (this.status() === 'danger' ? ruCircleAlert : RU_STATUS_ICON[this.status()]));
  private readonly glyph = viewChild('glyph', { read: ElementRef });

  constructor() {
    spinWhile(this.glyph, () => this.status() === 'loading');
  }
}
