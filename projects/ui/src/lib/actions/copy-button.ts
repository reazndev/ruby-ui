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
import { RuShape } from '../foundations/shape';
import { RuContentSwap } from '../effects';
import { RuIcon, ruCheck, ruCopy } from '../icons';
import { RuButtonSize, RuButtonVariant } from './button';

/** How long the check stays before the icon morphs back. Feedback time, not motion: not scaled. */
const COPIED_MS = 1600;

/**
 * Copies `value` with the CDK clipboard; the copy icon morphs into a check on the spring and back.
 * The look follows the content:
 * - icon only: a ghost square, the morphing icon is the whole feedback;
 * - with text: a quiet regular button whose label swaps up to `copiedLabel` and back.
 *
 *   <button ruCopyButton [value]="url" aria-label="Copy link"></button>
 *   <button ruCopyButton [value]="url">Copy link</button>
 *
 * `variant` overrides the paint the content picks, e.g. a raised icon button in a card's notch.
 */
@Component({
  selector: 'button[ruCopyButton]',
  exportAs: 'ruCopyButton',
  imports: [RuIcon, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RuShape],
  host: {
    class: 'ru-btn ru-interactive ru-copy',
    type: 'button',
    '[class.ru-btn-only-icon]': '!hasText()',
    '[attr.data-variant]': 'paintVariant()',
    '[attr.data-size]': 'size()',
    '[attr.data-layer]': 'paint() ? 1 : null',
    '[attr.data-paint]': 'paint()',
    '[attr.data-copied]': 'copied() ? "" : null',
    '(click)': 'copy()',
  },
  template: `
    <span class="ru-btn-body">
      <ru-icon [icon]="copied() ? check : copyIcon" morph="spring" />
      <ru-content-swap class="ru-copy-label" [key]="copied()" axis="y" [direction]="copied() ? 1 : -1">
        <span #text [hidden]="copied()"><ng-content /></span>
        @if (copied()) {
          <span>{{ copiedLabel() }}</span>
        }
      </ru-content-swap>
    </span>
  `,
  styleUrls: ['./button.scss', './copy-button.scss'],
})
export class RuCopyButton {
  readonly value = input.required<string>();
  /** Ghost or secondary; by default ghost when icon-only and secondary with text. */
  readonly variant = input<Extract<RuButtonVariant, 'ghost' | 'secondary'> | null>(null);
  readonly size = input<RuButtonSize>('md');
  /** Announced to screen readers after copying. */
  readonly announce = input('Copied');
  /** The label shown while copied, when the button has text. */
  readonly copiedLabel = input('Copied');
  readonly copiedChange = output<boolean>();

  readonly copied = signal(false);
  protected readonly hasText = signal(false);
  protected readonly paintVariant = computed(() => this.variant() ?? (this.hasText() ? 'secondary' : 'ghost'));
  /** Icon-only secondary raises like an icon button; with text it is the quiet regular button. */
  protected readonly paint = computed(() => {
    if (this.paintVariant() === 'ghost') return null;
    return this.hasText() ? 'quiet' : 'control';
  });
  protected readonly check = ruCheck;
  protected readonly copyIcon = ruCopy;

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
