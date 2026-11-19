import { Clipboard } from '@angular/cdk/clipboard';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { RuShape } from '../foundations/shape';
import { RuIcon, ruCheck, ruCopy } from '../icons';
import { RuButtonSize, RuButtonVariant } from './button';

/** How long the check stays before the icon morphs back. Feedback time, not motion: not scaled. */
const COPIED_MS = 1600;

/**
 * Copies `value` with the CDK clipboard; the copy icon morphs into a check on the spring and back.
 * Icon-only unless it has text. Read `copied()` (exportAs `ruCopyButton`) to swap the text.
 *
 *   <button ruCopyButton [value]="url" aria-label="Copy link"></button>
 *   <button ruCopyButton [value]="cmd" #c="ruCopyButton">{{ c.copied() ? 'Copied' : 'Copy' }}</button>
 */
@Component({
  selector: 'button[ruCopyButton]',
  exportAs: 'ruCopyButton',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RuShape],
  host: {
    class: 'ru-btn ru-interactive ru-copy',
    type: 'button',
    '[class.ru-btn-only-icon]': '!hasText()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[attr.data-layer]': 'variant() === "ghost" ? null : 1',
    '[attr.data-paint]': 'variant() === "ghost" ? null : "control"',
    '[attr.data-copied]': 'copied() ? "" : null',
    '(click)': 'copy()',
  },
  template: `
    <span class="ru-btn-body">
      <ru-icon [icon]="copied() ? check : copyIcon" morph="spring" />
      <ng-content />
    </span>
  `,
  styleUrls: ['./button.scss', './copy-button.scss'],
})
export class RuCopyButton {
  readonly value = input.required<string>();
  readonly variant = input<Extract<RuButtonVariant, 'ghost' | 'secondary'>>('ghost');
  readonly size = input<RuButtonSize>('md');
  /** Announced to screen readers after copying. */
  readonly announce = input('Copied');
  readonly copiedChange = output<boolean>();

  readonly copied = signal(false);
  protected readonly hasText = signal(false);
  protected readonly check = ruCheck;
  protected readonly copyIcon = ruCopy;

  private readonly clipboard = inject(Clipboard);
  private readonly announcer = inject(LiveAnnouncer);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    afterNextRender(() => this.hasText.set(!!host.textContent?.trim()));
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
