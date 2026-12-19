import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { RubyButton } from '../../actions/button';
import { RubyContentSwap } from '../../effects/content-swap';
import { motionBlur } from '../../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyHotkeys } from '../../overlays/hotkeys';
import { RubyAnnouncer } from '../../services/announcer';
import { injectRubyLabels } from '../../services/labels';

/** How long a first Escape waits for the second one. */
const ARM_MS = 4000;

/**
 * Save or discard pending changes: a floating +1 pill with a note, Discard and Save. Put it after
 * the form: it rises from the bottom while `dirty` is true and sticks to the bottom of the scroll
 * container, floating over long content. While it shows, ⌘S / Ctrl+S saves and Escape discards.
 * With `confirmDiscard` (the default) the first Escape only asks, and a second one within a few
 * seconds discards.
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
      #body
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
        [attr.data-armed]="armed() ? '' : null"
      >
        <ruby-content-swap
          [key]="armed()"
          [direction]="0"
          >{{ armed() ? labels.discardAsk : note() }}</ruby-content-swap
        >
      </span>
      <button
        rubyButton
        [variant]="armed() ? 'danger' : 'ghost'"
        [disabled]="saving()"
        (click)="discardNow()"
        >{{ labels.discard }}</button
      >
      <button
        rubyButton
        variant="primary"
        [loading]="saving()"
        (click)="saveNow()"
        >{{ labels.save }}</button
      >
    </div>
  `,
})
export class RubySaveBar {
  protected readonly labels = injectRubyLabels();
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly saving = input(false, { transform: booleanAttribute });
  readonly note = input(this.labels.unsavedChanges);
  /** The first Escape asks before discarding. */
  readonly confirmDiscard = input(true, { transform: booleanAttribute });
  readonly save = output<void>();
  readonly discard = output<void>();

  protected readonly armed = signal(false);
  private readonly body = viewChild<ElementRef<HTMLElement>>('body');
  private readonly motion = inject(RubyMotion);
  private readonly announcer = inject(RubyAnnouncer);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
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
      afterNextRender(
        () => {
          const el = this.body()?.nativeElement;
          if (el) {
            motionBlur(el, this.motion.ms(RUBY_DURATION.enter), 1.8, 'y');
          }
        },
        { injector: this.injector },
      );
      const offSave = hotkeys.bind('mod+s', () => this.saving() || this.saveNow(), {
        label: this.labels.saveChanges,
      });
      const offDiscard = hotkeys.bind('esc', () => this.escape(), {
        label: this.labels.discardChanges,
      });
      onCleanup(() => {
        offSave();
        offDiscard();
        this.setArmed(false);
      });
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.disarm));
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
