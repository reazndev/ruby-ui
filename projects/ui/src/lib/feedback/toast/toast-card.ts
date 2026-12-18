import { ChangeDetectionStrategy, Component, ElementRef, booleanAttribute, computed, input, output, viewChild } from '@angular/core';
import { RubyButton, RubyIconButton } from '../../actions/button';
import { RubyLayer, RubyShape } from '../../foundations/shape';
import { RubyIcon, rubyCircleAlert, rubyX } from '../../icons';
import { spinWhile } from '../spin';
import { RUBY_STATUS_ICON, RubyStatus } from '../status';
import { injectRubyLabels } from '../../services/labels';

/** A status, or `loading` while a task runs. */
export type RubyToastStatus = RubyStatus | 'loading';

/**
 * The look of one toast, without the stack: a pill with a small status glyph, one line of text and
 * an optional action. `ruby-toast` renders it inside the toaster; use it directly for a static
 * preview. The glyph morphs when the status changes, and spins while loading.
 *
 *   <ruby-toast-card status="success" heading="Link copied" />
 *   <ruby-toast-card heading="Block deleted" actionLabel="Undo" closable />
 */
@Component({
  selector: 'ruby-toast-card',
  imports: [RubyShape, RubyLayer, RubyIcon, RubyButton, RubyIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface" rubyShape rubyLayer="1">
      <ruby-icon
        #glyph
        class="glyph"
        [icon]="glyphIcon()"
        aria-hidden="true" />
      <span class="text">{{ heading() }}@if (description(); as detail) {<span class="detail">{{ detail }}</span>}</span>
      @if (actionLabel(); as label) {
        <button
          rubyButton
          size="sm"
          class="action"
          (click)="action.emit()">{{ label }}</button>
      }
      @if (closable()) {
        <button
          rubyIconButton
          round
          size="sm"
          class="close"
          [icon]="closeIcon"
          [aria-label]="labels.dismiss"
          (click)="dismiss.emit()"></button>
      }
    </div>
  `,
  styleUrl: './toast-card.scss',
  host: {
    '[attr.data-status]': 'status()',
  },
})
export class RubyToastCard {
  protected readonly labels = injectRubyLabels();
  readonly status = input<RubyToastStatus>('neutral');
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly actionLabel = input<string>();
  /** Shows a dismiss button at the end of the pill on hover and keyboard focus. */
  readonly closable = input(false, { transform: booleanAttribute });

  readonly action = output<void>();
  readonly dismiss = output<void>();

  protected readonly closeIcon = rubyX;
  // The shared danger glyph is an x, which would read as a second dismiss button next to ours.
  protected readonly glyphIcon = computed(() => (this.status() === 'danger' ? rubyCircleAlert : RUBY_STATUS_ICON[this.status()]));
  private readonly glyph = viewChild('glyph', { read: ElementRef });

  constructor() {
    spinWhile(this.glyph, () => this.status() === 'loading');
  }
}
