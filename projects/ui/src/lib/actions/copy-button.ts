import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Clipboard } from '@angular/cdk/clipboard';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';

import { RubyContentSwap } from '../effects';
import { RubyButtonBody, RubyButtonSurface, type RubyButtonVariant } from './button-surface';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { layoutSize } from '../foundations/shape/box';
import { RubyShape } from '../foundations/shape/shape';
import { rubyCheck, rubyCopy } from '../icons';
import { injectLabelOr } from '../services/labels';

/** How long the check stays before the icon morphs back. Feedback time, not motion: not scaled. */
const COPIED_MS = 1600;

/**
 * Copies `value` with the CDK clipboard; the copy icon morphs into a check on the spring and back.
 * The look follows the content:
 * - icon only: a ghost square, the morphing icon is the whole feedback;
 * - with text: a quiet regular button whose label swaps up to `copiedLabel` and back.
 *
 *   <button rubyCopyButton [value]="url" aria-label="Copy link"></button>
 *   <button rubyCopyButton [value]="url">Copy link</button>
 *
 * `variant` overrides the paint the content picks, e.g. a quiet icon button in a card's notch.
 */
@Component({
  selector: 'button[rubyCopyButton]',
  exportAs: 'rubyCopyButton',
  imports: [RubyButtonBody, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RubyShape],
  host: {
    class: 'ruby-copy',
    type: 'button',
    '[class.ruby-btn-only-icon]': '!hasText()',
    '[attr.data-copied]': 'copied() ? "" : null',
    '[style.min-width.px]': 'held()',
    '(click)': 'copy()',
  },
  template: `
    <span
      rubyButtonBody
      [icon]="copied() ? check : copyIcon"
      morph="spring"
    >
      <ruby-content-swap
        class="ruby-copy-label"
        [key]="copied()"
        axis="y"
        [direction]="copied() ? 1 : -1"
      >
        <span
          #text
          class="ruby-btn-label"
          [hidden]="copied()"
          ><ng-content
        /></span>
        @if (copied()) {
          <span class="ruby-btn-label">{{ copiedLabel() }}</span>
        }
      </ruby-content-swap>
    </span>
  `,
  styleUrl: './copy-button.scss',
})
export class RubyCopyButton extends RubyButtonSurface {
  readonly value = input.required<string>();
  /** Overrides the paint the content picks: ghost when icon-only, secondary (quiet) with text. */
  readonly variant = input<Extract<RubyButtonVariant, 'ghost' | 'secondary'> | null>(null);
  /** Announced to screen readers after copying. */
  readonly announceOverride = input<string>(undefined, { alias: 'announce' });
  readonly announce = injectLabelOr(this.announceOverride, 'copied');
  /** The label shown while copied, when the button has text. */
  readonly copiedLabelOverride = input<string>(undefined, { alias: 'copiedLabel' });
  readonly copiedLabel = injectLabelOr(this.copiedLabelOverride, 'copied');
  readonly copiedChange = output<boolean>();

  readonly copied = signal(false);
  protected readonly hasText = signal(false);
  /** The button's width before the copy. "Copied" is often shorter, and must not pull neighbours in. */
  protected readonly held = signal<number | null>(null);
  protected readonly faceVariant = computed(
    () => this.variant() ?? (this.hasText() ? 'secondary' : 'ghost'),
  );
  protected readonly check = rubyCheck;
  protected readonly copyIcon = rubyCopy;

  private readonly text = viewChild.required<ElementRef<HTMLElement>>('text');
  private readonly clipboard = inject(Clipboard);
  private readonly announcer = inject(LiveAnnouncer);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    afterNextRender(() => this.hasText.set(Boolean(this.text().nativeElement.textContent.trim())));
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  copy(): void {
    if (!this.clipboard.copy(this.value())) {
      return;
    }
    this.held.update((width) => width ?? layoutSize(this.host)[0]);
    this.set(true);
    this.announcer
      .announce(this.announce(), 'polite')
      .catch((error: unknown) => reportError(error));
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.set(false);
      // The label eases back to its own width first.
      this.timer = setTimeout(() => this.held.set(null), this.motion.ms(RUBY_DURATION.move));
    }, COPIED_MS);
  }

  private set(copied: boolean): void {
    this.copied.set(copied);
    this.copiedChange.emit(copied);
  }
}
