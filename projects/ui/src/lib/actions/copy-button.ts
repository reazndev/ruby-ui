import { Clipboard } from '@angular/cdk/clipboard';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { RubyShape } from '../foundations/shape';
import { RubyContentSwap } from '../effects';
import { RubyIcon, rubyCheck, rubyCopy } from '../icons';
import { RubyButtonSize, RubyButtonVariant, buttonPaint } from './button';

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
  imports: [RubyIcon, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RubyShape],
  host: {
    class: 'ruby-btn ruby-interactive ruby-copy',
    type: 'button',
    '[class.ruby-btn-only-icon]': '!hasText()',
    '[attr.data-variant]': 'paintVariant()',
    '[attr.data-size]': 'size()',
    '[attr.data-layer]': 'paint() ? 1 : null',
    '[attr.data-paint]': 'paint()',
    '[attr.data-copied]': 'copied() ? "" : null',
    '(click)': 'copy()',
  },
  template: `
    <span class="ruby-btn-body">
      <ruby-icon [icon]="copied() ? check : copyIcon" morph="spring" />
      <ruby-content-swap class="ruby-copy-label" [key]="copied()" axis="y" [direction]="copied() ? 1 : -1">
        <span #text class="ruby-btn-label" [hidden]="copied()"><ng-content /></span>
        @if (copied()) {
          <span class="ruby-btn-label">{{ copiedLabel() }}</span>
        }
      </ruby-content-swap>
    </span>
  `,
  styleUrls: ['./button.scss', './copy-button.scss'],
})
export class RubyCopyButton {
  readonly value = input.required<string>();
  /** Overrides the paint the content picks: ghost when icon-only, secondary (quiet) with text. */
  readonly variant = input<Extract<RubyButtonVariant, 'ghost' | 'secondary'> | null>(null);
  readonly size = input<RubyButtonSize>('md');
  /** Announced to screen readers after copying. */
  readonly announce = input('Copied');
  /** The label shown while copied, when the button has text. */
  readonly copiedLabel = input('Copied');
  readonly copiedChange = output<boolean>();

  readonly copied = signal(false);
  protected readonly hasText = signal(false);
  protected readonly paintVariant = computed(() => this.variant() ?? (this.hasText() ? 'secondary' : 'ghost'));
  protected readonly paint = computed(() => buttonPaint(this.paintVariant()));
  protected readonly check = rubyCheck;
  protected readonly copyIcon = rubyCopy;

  private readonly text = viewChild.required<ElementRef<HTMLElement>>('text');
  private readonly clipboard = inject(Clipboard);
  private readonly announcer = inject(LiveAnnouncer);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => this.hasText.set(!!this.text().nativeElement.textContent?.trim()));
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  copy(): void {
    if (!this.clipboard.copy(this.value())) return;
    this.set(true);
    this.announcer.announce(this.announce(), 'polite');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.set(false), COPIED_MS);
  }

  private set(copied: boolean): void {
    this.copied.set(copied);
    this.copiedChange.emit(copied);
  }
}
