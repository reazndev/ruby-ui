import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';

import { RubyButton } from '../../actions/button';
import { RubyContentSwap } from '../../effects/content-swap';
import { scrollerOf } from '../../foundations/dom';
import { tween } from '../../foundations/motion/drag';
import { easeIo } from '../../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { RUBY_GLOBAL_SCOPE, RubyHotkeys } from '../../overlays/hotkeys';
import { RubyAnnouncer } from '../../services/announcer';
import { injectLabelOr, injectRubyLabels } from '../../services/labels';

/** How long a first Escape waits for the second one. */
const ARM_MS = 4000;

/**
 * Save or discard pending changes: a floating +1 pill with a note, Discard and Save. Put it after
 * the form: it rises from the bottom while `dirty` is true and sticks to the bottom of the scroll
 * container, floating over long content. While it shows, ⌘S / Ctrl+S saves and Escape discards.
 * With `confirmDiscard` (the default) the first Escape only asks, and a second one within a few
 * seconds discards. `failed` turns the note into an error. Extra buttons with the
 * `rubySaveBarAction` attribute sit before Discard.
 *
 *   <ruby-save-bar [dirty]="dirty()" [saving]="saving()" (save)="save()" (discard)="discard()" />
 */
@Component({
  selector: 'ruby-save-bar',
  imports: [RubyButton, RubyShape, RubyLayer, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './save-bar.scss',
  host: {
    class: 'ruby-save-bar',
    tabindex: '-1',
    '(focusin)': 'rememberFocus($event)',
  },
  // The bar stays mounted and moves by transition, so a quick undo turns it around mid-flight.
  template: `
    <div
      class="ruby-save-bar-body"
      rubyShape
      rubyLayer="1"
      role="region"
      [attr.aria-label]="labels.unsavedChanges"
      [attr.data-shown]="dirty() ? '' : null"
      [inert]="!dirty()"
    >
      <span
        class="ruby-save-bar-note"
        [attr.data-alert]="armed() || failed() ? '' : null"
      >
        <ruby-content-swap
          [key]="message()"
          [direction]="0"
          >{{ message() }}</ruby-content-swap
        >
      </span>
      <ng-content select="[rubySaveBarAction]" />
      <button
        rubyButton
        [variant]="armed() ? 'danger' : 'ghost'"
        [disabled]="saving()"
        (click)="discardNow()"
        >{{ discardLabel() }}</button
      >
      <button
        rubyButton
        variant="primary"
        [loading]="saving()"
        [disabled]="saveDisabled()"
        (click)="saveNow()"
        >{{ saveLabel() }}</button
      >
    </div>
  `,
})
export class RubySaveBar {
  protected readonly labels = injectRubyLabels();
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly saving = input(false, { transform: booleanAttribute });
  /** The last save failed: the note says so until this turns false. Clear it on the next save. */
  readonly failed = input(false, { transform: booleanAttribute });
  readonly noteOverride = input<string>(undefined, { alias: 'note' });
  readonly note = injectLabelOr(this.noteOverride, 'unsavedChanges');
  /** The first Escape asks before discarding. */
  readonly confirmDiscard = input(true, { transform: booleanAttribute });
  /** Save is disabled and ⌘S does nothing, for changes that cannot be saved yet. */
  readonly saveDisabled = input(false, { transform: booleanAttribute });
  /** The hotkey scope ⌘S and Escape belong to, such as a dialog's `rubyHotkeyScope`. */
  readonly shortcutScope = input(RUBY_GLOBAL_SCOPE);
  readonly saveLabelOverride = input<string>(undefined, { alias: 'saveLabel' });
  readonly saveLabel = injectLabelOr(this.saveLabelOverride, 'save');
  readonly discardLabelOverride = input<string>(undefined, { alias: 'discardLabel' });
  readonly discardLabel = injectLabelOr(this.discardLabelOverride, 'discard');
  readonly save = output<void>();
  readonly discard = output<void>();

  protected readonly armed = signal(false);
  protected readonly message = computed(() => {
    if (this.armed()) {
      return this.labels.discardAsk;
    }
    return this.failed() ? this.labels.saveFailed : this.note();
  });
  private readonly announcer = inject(RubyAnnouncer);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private stopScroll?: () => void;
  private returnTo?: HTMLElement;
  private outcome?: string;
  private disarm: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const hotkeys = inject(RubyHotkeys);
    effect((onCleanup) => {
      if (!this.dirty()) {
        if (this.outcome !== undefined && this.outcome !== '') {
          this.announcer.polite(this.outcome).catch((error: unknown) => reportError(error));
        }
        this.outcome = undefined;
        return;
      }
      untracked(() => this.announcer.polite(this.note())).catch((error: unknown) =>
        reportError(error),
      );
      this.stopScroll?.();
      onCleanup(() => {
        this.setArmed(false);
        // Also runs when the bar goes with its page, which must not scroll then.
        if (!untracked(this.dirty)) {
          this.closeSpace();
        }
      });
    });
    effect(() => {
      if (!this.dirty() || !this.failed()) {
        return;
      }
      // Undoing the changes by hand later must not announce this save as done.
      this.outcome = undefined;
      this.announcer.polite(this.labels.saveFailed).catch((error: unknown) => reportError(error));
    });
    // Apart from the first effect, so moving the keys to another scope does not announce again.
    effect((onCleanup) => {
      if (!this.dirty()) {
        return;
      }
      const scope = this.shortcutScope();
      // ⌘S stays bound while Save is disabled, so the browser's Save page dialog never opens.
      const offSave = hotkeys.bind('mod+s', () => this.canSave() && this.saveNow(), {
        scope,
        label: this.labels.saveChanges,
      });
      const offDiscard = hotkeys.bind('esc', () => this.escape(), {
        scope,
        label: this.labels.discardChanges,
      });
      onCleanup(() => {
        offSave();
        offDiscard();
      });
    });
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.disarm);
      this.stopScroll?.();
    });
  }

  /**
   * The bar's space below the content goes in one step once the bar has sunk out. A container
   * scrolled into that space would jump back by it, so it scrolls back while the bar sinks.
   */
  private closeSpace(): void {
    const scroller = scrollerOf(this.host);
    const margin = nonZeroOr(parseFloat(getComputedStyle(this.host).marginTop), 0);
    const space = this.host.offsetHeight + margin;
    const from = scroller.scrollTop;
    const to = Math.max(0, scroller.scrollHeight - scroller.clientHeight - space);
    if (from <= to) {
      return;
    }
    this.stopScroll = tween(this.motion.ms(RUBY_DURATION.move), easeIo, (p) =>
      scroller.scrollTo({ top: from + (to - from) * p, behavior: 'instant' }),
    );
  }

  protected rememberFocus(event: FocusEvent): void {
    const from = event.relatedTarget;
    if (from instanceof HTMLElement && !this.host.contains(from)) {
      this.returnTo = from;
    }
  }

  private prepare(outcome: string): void {
    this.outcome = outcome;
    if (!this.host.contains(this.host.ownerDocument.activeElement)) {
      return;
    }
    const target = this.returnTo?.isConnected === true ? this.returnTo : this.host;
    target.focus({ preventScroll: true });
  }

  private canSave(): boolean {
    return !this.saving() && !this.saveDisabled();
  }

  protected saveNow(): void {
    this.prepare(this.labels.changesSaved);
    this.save.emit();
  }

  protected discardNow(): void {
    this.prepare(this.labels.changesDiscarded);
    this.setArmed(false);
    this.discard.emit();
  }

  private escape(): void {
    if (this.saving()) {
      return;
    }
    if (!this.confirmDiscard() || this.armed()) {
      this.discardNow();
      return;
    }
    this.setArmed(true);
    this.announcer
      .polite(this.labels.discardAskAgain)
      .catch((error: unknown) => reportError(error));
  }

  private setArmed(armed: boolean): void {
    clearTimeout(this.disarm);
    this.armed.set(armed);
    if (armed) {
      this.disarm = setTimeout(() => this.armed.set(false), ARM_MS);
    }
  }
}
