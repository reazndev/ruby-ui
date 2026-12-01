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
import { RuLayer, RuShape, badgeNotchShape } from '../../foundations/shape';
import { RuIcon, RuIconData, ruX } from '../../icons';
import { spinWhile } from '../spin';
import { RU_STATUS_ICON, RuStatus } from '../status';

/** A status, or `loading` while a task runs. */
export type RuToastStatus = RuStatus | 'loading';

/**
 * Where the status badge sits: in a notch on the top-left corner, inside the card before the text,
 * or nowhere (text only).
 */
export type RuToastBadge = 'notch' | 'inline' | 'none';

/**
 * The look of one toast, without the stack: a card with its status badge set in a corner notch
 * with curved shoulders. `ru-toast` renders it inside the toaster; use it directly for a static
 * preview. `badge="inline"` drops the notch and sets the badge inside the card instead;
 * `badge="none"` drops the badge and leaves the text. `tint` washes the card in the status color, so
 * the status still reads without a badge.
 *
 *   <ru-toast-card status="success" heading="Deployed" body="main is live" />
 *   <ru-toast-card badge="inline" status="success" heading="Deployed" body="main is live" />
 */
@Component({
  selector: 'ru-toast-card',
  imports: [RuShape, RuLayer, RuIcon, RuButton, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface" [ruShape]="notched() ? notch : ''" [ruShapeTarget]="notched() ? badgeEl() : null" ruLayer="2">
      @if (badge() !== 'none') {
        <span class="badge" #badge>
          <ru-icon #glyph [icon]="shownIcon()" />
        </span>
      }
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
    '[attr.data-badge]': 'badge()',
    '[attr.data-tint]': 'tint() ? "" : null',
    '[attr.data-ready]': 'ready() ? "" : null',
  },
})
export class RuToastCard {
  readonly status = input<RuToastStatus>('neutral');
  readonly heading = input.required<string>();
  readonly body = input<string>();
  /** Replaces the status icon. */
  readonly icon = input<RuIconData>();
  readonly badge = input<RuToastBadge>('notch');
  /** Washes the card in the status color: green, amber, blue or red, gray while loading. Neutral stays plain. */
  readonly tint = input(false, { transform: booleanAttribute });
  readonly actionLabel = input<string>();
  /** Shows a dismiss button in the top-right corner on hover and keyboard focus. */
  readonly closable = input(false, { transform: booleanAttribute });

  readonly action = output<void>();
  readonly dismiss = output<void>();

  protected readonly notch = badgeNotchShape;
  protected readonly ready = signal(false);
  protected readonly notched = computed(() => this.badge() === 'notch');
  protected readonly shownIcon = computed(() => this.icon() ?? RU_STATUS_ICON[this.status()]);
  protected readonly closeIcon = ruX;

  private readonly glyph = viewChild('glyph', { read: ElementRef<Element> });
  protected readonly badgeEl = viewChild('badge', { read: ElementRef<HTMLElement> });

  constructor() {
    afterNextRender(() => requestAnimationFrame(() => this.ready.set(true)));
    spinWhile(this.glyph, () => this.status() === 'loading');
  }
}
