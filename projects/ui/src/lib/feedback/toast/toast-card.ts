import {
  ChangeDetectionStrategy,
  afterNextRender,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RuButton, RuIconButton } from '../../actions';
import { RuLayer, RuShape, ShapeKind, badgeNotchShape, rectShape } from '../../foundations/shape';
import { RuIcon, RuIconData, ruX } from '../../icons';
import { spinWhile } from '../spin';
import { RU_STATUS_ICON, RuStatus } from '../status';

/**
 * - `notch`: a card with its status badge set in a corner notch with curved shoulders (the sketch).
 * - `island`: a pill that shows the title and opens on hover or tap to show the body and action.
 * - `ring`: one compact line; a ring around the badge counts down the time left.
 */
export type RuToastVariant = 'notch' | 'island' | 'ring';

/** A status, or `loading` while a task runs. */
export type RuToastStatus = RuStatus | 'loading';

const KIND: Record<RuToastVariant, ShapeKind> = { notch: badgeNotchShape, island: rectShape, ring: rectShape };

/**
 * The look of one toast, without the stack. `ru-toast` renders it inside the toaster; use it
 * directly for a static preview.
 *
 *   <ru-toast-card variant="notch" status="success" heading="Deployed" body="main is live" />
 */
@Component({
  selector: 'ru-toast-card',
  imports: [RuShape, RuLayer, RuIcon, RuButton, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="surface"
      [ruShape]="kind()"
      [ruShapeTarget]="variant() === 'notch' ? badge : null"
      ruLayer="2"
      (click)="variant() === 'island' && pinned.set(!pinned())"
    >
      <span class="badge" #badge>
        <ru-icon #glyph [icon]="shownIcon()" />
        @if (variant() === 'ring' && timer()) {
          @for (k of [timerKey()]; track k) {
            <svg class="timer" viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="18.5" pathLength="100" [style.animation-duration.ms]="timer()" />
            </svg>
          }
        }
      </span>
      <b class="title">{{ heading() }}</b>
      @if (body() || actionLabel()) {
        <div class="more">
          <div class="more-inner">
            @if (body()) {
              <span class="body">{{ body() }}</span>
            }
            @if (actionLabel(); as label) {
              <button
                ruButton
                size="sm"
                [variant]="variant() === 'ring' ? 'ghost' : 'secondary'"
                class="action"
                (click)="$event.stopPropagation(); action.emit()"
              >
                {{ label }}
              </button>
            }
          </div>
        </div>
      }
    </div>
    @if (closable() && variant() === 'notch') {
      <button ruIconButton round size="sm" variant="secondary" class="close" [icon]="closeIcon" aria-label="Dismiss" (click)="dismiss.emit()"></button>
    }
  `,
  styleUrl: './toast-card.scss',
  host: {
    '[attr.data-variant]': 'variant()',
    '[attr.data-status]': 'status()',
    '[attr.data-open]': 'open() || pinned() ? "" : null',
    '[attr.data-ready]': 'ready() ? "" : null',
  },
})
export class RuToastCard {
  readonly variant = input<RuToastVariant>('notch');
  readonly status = input<RuToastStatus>('neutral');
  readonly heading = input.required<string>();
  readonly body = input<string>();
  /** Replaces the status icon. */
  readonly icon = input<RuIconData>();
  readonly actionLabel = input<string>();
  /** Shows a dismiss button (notch only; the others dismiss by swipe or timeout). */
  readonly closable = input(false, { transform: booleanAttribute });
  /** Island: open, showing body and action. It also opens on hover and toggles on tap. */
  readonly open = input(false, { transform: booleanAttribute });
  /** Ring: the time left in ms; the ring runs out over it. Unset hides the ring. */
  readonly timer = input<number | null>(null);
  /** Ring: a new value restarts the countdown. */
  readonly timerKey = input(0);

  readonly action = output<void>();
  readonly dismiss = output<void>();

  protected readonly pinned = signal(false);
  protected readonly ready = signal(false);
  protected readonly kind = computed(() => KIND[this.variant()]);
  protected readonly shownIcon = computed(() => this.icon() ?? RU_STATUS_ICON[this.status()]);
  protected readonly closeIcon = ruX;

  private readonly glyph = viewChild('glyph', { read: ElementRef<Element> });

  constructor() {
    afterNextRender(() => requestAnimationFrame(() => this.ready.set(true)));
    spinWhile(this.glyph, () => this.status() === 'loading');
  }
}
