import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectPromptComposerState,
  NgpPromptComposer,
  NgpPromptComposerDictation,
  NgpPromptComposerInput,
} from 'ng-primitives/ai';

import { RubyButton, RubyIconButton } from '../actions/button';
import { RubyTextarea } from '../fields/field';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { type RubyDefaultSubmitOn } from '../foundations/config/tokens';
import { listen } from '../foundations/dom';
import { rubyArrowUp, rubyMic, rubySquare } from '../icons';
import { RubyAttachment } from './attachment';
import { watchMicLevel } from './mic-level';
import { RubyThread } from './thread';
import { RubyAnimateHeight } from '../effects/animate-height';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import type { ShapeKind } from '../foundations/shape/kinds';
import { RubyShape } from '../foundations/shape/shape';
import { relatedNode, requireElement } from '../foundations/targets';
import { cornerNotchShape } from '../layout/kinds';
import { injectLabelOr, injectRubyLabels } from '../services/labels';

/**
 * - `tray`: a −1 card that sinks one step deeper in a −1 tray; the send button sits in a notch
 *   cut from the card's bottom corner at the end of the row, tools along the card's bottom.
 * - `pill`: one −1 pill with tools, text and send in a row; as the text wraps it grows into a
 *   20px card.
 */
export type RubyComposerLayout = 'tray' | 'pill';

/**
 * Which keys send:
 * - `enter`: Enter sends, Shift+Enter adds a line.
 * - `mod-enter`: Ctrl+Enter (Cmd+Enter on a Mac) sends, Enter adds a line. Suits long prompts
 *   and touch keyboards, whose Enter key users expect to break the line.
 */
export type RubyComposerSubmitOn = RubyDefaultSubmitOn;

/** Where a trigger sits in the text, as `selectionStart`-style offsets: `end` is exclusive. */
export interface RubyComposerTriggerRange {
  readonly start: number;
  readonly end: number;
}

/**
 * A mention or command the caret is in: a trigger character typed at the start of the text or
 * after a space, plus the word after it. `query` is the text between the character and the caret;
 * `range` covers the whole word, character included, for `replaceTrigger` to replace.
 */
export interface RubyComposerTrigger {
  readonly char: string;
  readonly query: string;
  readonly range: RubyComposerTriggerRange;
}

/** Keys that go to the app's suggestion list, through `triggerKeydown`, while a trigger is open. */
const TRIGGER_KEYS = new Set(['ArrowUp', 'ArrowDown', 'Enter', 'Tab', 'Escape']);

/** The trigger the caret is in, or null. Only a collapsed caret can be in one. */
export function findComposerTrigger(
  text: string,
  start: number,
  end: number,
  chars: readonly string[],
): RubyComposerTrigger | null {
  if (start !== end || chars.length === 0) {
    return null;
  }
  const before = text.slice(0, start);
  const wordStart = before.search(/\S*$/);
  const char = text.charAt(wordStart);
  if (!chars.includes(char)) {
    return null;
  }
  const wordEnd = start + (/^\S*/.exec(text.slice(start))?.[0].length ?? 0);
  return {
    char,
    query: text.slice(wordStart + char.length, start),
    range: { start: wordStart, end: wordEnd },
  };
}

function sameTrigger(a: RubyComposerTrigger | null, b: RubyComposerTrigger | null): boolean {
  return (
    a?.char === b?.char &&
    a?.query === b?.query &&
    a?.range.start === b?.range.start &&
    a?.range.end === b?.range.end
  );
}

/** What `keyCode` reads while an IME composes, in browsers that do not set `isComposing`. */
const IME_KEY_CODE = 229;

/** Bars in the dictation level meter. */
const LEVEL_BARS = 5;

/** Below this width (the container step in docs/design.md) the composer lays out as a pill. */
const PILL_BELOW = 440;

const notchRight = cornerNotchShape('bottom-right');
const notchLeft = cornerNotchShape('bottom-left');
/** The notch goes where the send button sits: at the end of the row, on the left in RTL. */
const NOTCH: ShapeKind = (ctx) =>
  ctx.target && ctx.target.x + ctx.target.width / 2 < ctx.width / 2
    ? notchLeft(ctx)
    : notchRight(ctx);

/**
 * The prompt box of a chat, on ng-primitives prompt composer: Enter sends, Shift+Enter adds a
 * line (`submitOn="mod-enter"` swaps them for Ctrl/Cmd+Enter and Enter), the text grows the box.
 * `[(value)]` binds the draft; sending clears it unless `clearOnSend` is off. `ruby-attachment`s go in a row above the text; anything else inside
 * (attach button, model picker) goes in the tools slot. While `streaming`, the send button morphs
 * into a stop button and Enter does nothing. Inside `ruby-thread`, suggestions fill it and sending
 * scrolls the thread to the bottom.
 *
 * The mic button dictates into the text (Web Speech API, through ng-primitives): words appear as
 * they are spoken and the button grows into a level meter that moves with the voice. A second
 * press or Escape stops. Browsers without speech recognition do not show the button. Files dropped
 * on the composer go to `attach`, as pasted ones do.
 *
 * It picks its layout from its own width: the notched tray when there is room, the growing pill
 * below 440px. `look` forces either one; `layout()` says which one shows.
 *
 *   <ruby-prompt-composer #composer [streaming]="busy()" (send)="ask($event)" (stop)="cancel()" (attach)="add($event)">
 *     @for (f of files(); track f.id) { <ruby-attachment [name]="f.name" (removed)="drop(f)" /> }
 *     <button rubyIconButton round [icon]="rubyPaperclip" aria-label="Attach"></button>
 *     @if (composer.layout() === 'tray') {
 *       <ruby-select look="quiet" [options]="models" [(value)]="model" aria-label="Model" />
 *     }
 *   </ruby-prompt-composer>
 */
@Component({
  selector: 'ruby-prompt-composer',
  exportAs: 'rubyPromptComposer',
  imports: [
    NgpPromptComposerInput,
    NgpPromptComposerDictation,
    RubyTextarea,
    RubyShape,
    RubyButton,
    RubyIconButton,
    RubyAnimateHeight,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    { directive: NgpPromptComposer, outputs: ['ngpPromptComposerSubmit: send'] },
    RubyShape,
  ],
  host: {
    class: 'ruby-composer',
    '[attr.data-look]': 'layout()',
    '[attr.data-layer]': 'layout() === "tray" ? -1 : null',
    '[attr.data-streaming]': 'streaming() ? "" : null',
    '[attr.data-dictating]': 'composer().isDictating() ? "" : null',
    '[attr.data-drop]': 'dropping() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '(dragenter)': 'onDrag($event)',
    '(dragover)': 'onDrag($event)',
    '(dragleave)': 'onDragLeave($event)',
    '(drop)': 'onDrop($event)',
  },
  template: `
    <!-- template-disable-next-line click-events-have-key-events, interactive-supports-focus -- pointer shortcut to the textarea, which is in the tab order -->
    <div
      class="ruby-composer-frame"
      [rubyShape]="layout() === 'tray' ? notch : ''"
      [rubyShapeTarget]="layout() === 'tray' ? sendButton() : null"
      data-layer="-1"
      (click)="focusText($event)"
    >
      <div
        class="ruby-composer-files"
        rubyAnimateHeight
        ><ng-content select="ruby-attachment"
      /></div>
      <textarea
        #text
        class="ruby-composer-text"
        ngpPromptComposerInput
        rubyTextarea
        [attr.placeholder]="placeholder()"
        [attr.aria-label]="label()"
        [attr.maxlength]="maxLength() ?? null"
        [disabled]="disabled()"
        (paste)="onPaste($event)"
      ></textarea>
      <div class="ruby-composer-tools"><ng-content /></div>
      @if (dictation() && composer().dictationSupported) {
        <button
          #mic
          rubyButton
          class="ruby-btn-only-icon ruby-composer-mic"
          ngpPromptComposerDictation
          [ngpPromptComposerDictationLanguage]="dictationLanguage()"
          [disabled]="disabled()"
          data-round
          [iconEnd]="micIcon"
          [variant]="composer().isDictating() ? 'secondary' : 'ghost'"
          [attr.aria-label]="composer().isDictating() ? labels.stopDictation : labels.dictate"
          [attr.aria-pressed]="composer().isDictating()"
        >
          <span
            class="ruby-composer-level"
            aria-hidden="true"
          >
            @for (bar of bars; track bar) {
              <span></span>
            }
          </span>
        </button>
      }
      <button
        #send
        rubyIconButton
        round
        class="ruby-composer-send"
        variant="primary"
        [size]="layout() === 'tray' ? 'lg' : 'md'"
        [icon]="streaming() ? stopIcon : sendIcon"
        [aria-label]="streaming() ? labels.stop : labels.send"
        [disabled]="disabled() || (!streaming() && !composer().hasPrompt())"
        (click)="onSendClick()"
      ></button>
    </div>
  `,
  styleUrl: './prompt-composer.scss',
})
export class RubyPromptComposer {
  protected readonly labels = injectRubyLabels();
  /** `auto` follows the composer's width; `tray` or `pill` holds that layout at any width. */
  readonly look = input<RubyComposerLayout | 'auto'>('auto');
  /** An answer is streaming: send becomes stop and Enter does nothing. */
  readonly streaming = input(false, { transform: booleanAttribute });
  readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  readonly placeholder = injectLabelOr(this.placeholderOverride, 'promptPlaceholder');
  /** Accessible name of the text box. */
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'prompt');
  readonly stop = output<void>();
  /** The draft. Typing, dictation, suggestions and sending all write it back. */
  readonly value = model('');
  /** Empty the text after a send. Turn off to keep the draft until the app clears `value`. */
  readonly clearOnSend = input(injectRubyDefaults('promptComposer').clearOnSend ?? true, {
    transform: booleanAttribute,
  });
  /** Which keys send (see RubyComposerSubmitOn). */
  readonly submitOn = input<RubyComposerSubmitOn>(
    injectRubyDefaults('promptComposer').submitOn ?? 'enter',
  );
  /** Locks the text, mic and send. Stop goes too, so leave it off while an answer streams. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Most characters the user can type or paste. Text set through `value` is not cut. */
  readonly maxLength = input<number>();
  /**
   * Characters that start a mention or command, such as `['@', '/']`. Empty (the default) turns
   * triggers off.
   */
  readonly triggers = input<readonly string[]>([]);
  /** The trigger the caret entered, moved in or left (null). The app shows its own list for it. */
  readonly trigger = output<RubyComposerTrigger | null>();
  /**
   * Arrow up and down, Enter, Tab and Escape while a trigger is open. The composer keeps them
   * from the text (no caret move, newline or send) so the app's list can use them. Escape also
   * closes the trigger until the caret leaves its word.
   */
  readonly triggerKeydown = output<KeyboardEvent>();
  /** Show the mic button where the browser can transcribe speech. */
  readonly dictation = input(injectRubyDefaults('promptComposer').dictation ?? true, {
    transform: booleanAttribute,
  });
  /** BCP 47 language dictation listens for; the page's `lang`, then the browser's, when unset. */
  readonly dictationLanguage = input<string>();
  /** Files pasted into or dropped on the composer (a screenshot, say), for the app to attach. */
  readonly attach = output<File[]>();

  private readonly width = signal<number | null>(null);
  /** The layout on screen. */
  readonly layout = computed<RubyComposerLayout>(() => {
    const look = this.look();
    if (look !== 'auto') {
      return look;
    }
    const width = this.width();
    return width !== null && width < PILL_BELOW ? 'pill' : 'tray';
  });

  protected readonly composer = injectPromptComposerState();
  private readonly thread = inject(RubyThread, { optional: true });
  private readonly motion = inject(RubyMotion);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly sendButton = computed(() => this.sendRef().nativeElement);
  protected readonly notch = NOTCH;
  protected readonly sendIcon = rubyArrowUp;
  protected readonly stopIcon = rubySquare;
  protected readonly micIcon = rubyMic;
  protected readonly bars = Array.from({ length: LEVEL_BARS }, (_, i) => i);
  /** Files are dragged over the composer. */
  protected readonly dropping = signal(false);
  private openTrigger: RubyComposerTrigger | null = null;
  /** Where the trigger closed with Escape starts; it stays closed until the caret leaves it. */
  private dismissedAt: number | null = null;
  private readonly micRef = viewChild<unknown, ElementRef<HTMLButtonElement>>('mic', {
    read: ElementRef,
  });
  private readonly sendRef = viewChild.required<unknown, ElementRef<HTMLButtonElement>>('send', {
    read: ElementRef,
  });
  private readonly textRef = viewChild.required<unknown, ElementRef<HTMLTextAreaElement>>('text', {
    read: ElementRef,
  });

  constructor() {
    const host = this.host;
    const destroyRef = inject(DestroyRef);

    // Runs before the primitive's own Enter handler on the textarea, which only knows plain Enter.
    listen<KeyboardEvent>(host, 'keydown', (e) => this.onKeydown(e), { capture: true, destroyRef });

    // The caret can enter or leave a trigger by typing, clicking or moving with the keys.
    const caretMoved = (e: Event) => {
      if (
        this.triggers().length === 0 ||
        (e instanceof InputEvent && e.isComposing) ||
        !requireElement(e.target, Element).matches('.ruby-composer-text')
      ) {
        return;
      }
      this.readTrigger();
    };
    for (const type of ['input', 'click', 'keyup', 'compositionend']) {
      listen(host, type, caretMoved, { destroyRef });
    }

    // One draft for both sides: whichever changed since the last sync wins. The prompt changes
    // through typing, dictation, suggestions and sends; `value` through the app.
    let synced = this.value();
    effect(() => {
      const value = this.value();
      const prompt = this.composer().prompt();
      untracked(() => {
        if (value !== synced) {
          synced = value;
          if (prompt !== value) {
            this.composer().setPrompt(value);
          }
        } else if (prompt !== synced) {
          synced = prompt;
          this.value.set(prompt);
        }
      });
    });

    // The level meter listens only while dictating, so the microphone is released as soon as it stops.
    effect((onCleanup) => {
      const mic = this.micRef()?.nativeElement;
      if (!mic || !this.composer().isDictating()) {
        return;
      }
      onCleanup(watchMicLevel(mic, LEVEL_BARS));
    });

    // The first width is read in the render that creates the composer, so a phone never paints
    // the tray first.
    afterNextRender({
      earlyRead: () => host.getBoundingClientRect().width,
      write: (width) => {
        this.width.set(width);
        const resized: RubyMeasure = ([entry]) =>
          this.width.set(entry.borderBoxSize[0]?.inlineSize ?? entry.contentRect.width);
        rubySizes.observe(host, resized);
        destroyRef.onDestroy(() => rubySizes.unobserve(host, resized));
      },
    });
  }

  /** Moves focus to the text box. */
  focus(): void {
    this.textRef().nativeElement.focus();
  }

  /**
   * Owns every key that sends. Holds Enter while an IME is composing (Enter then confirms the word,
   * it must not send) and hands list keys to the app while a trigger is open.
   */
  private onKeydown(e: KeyboardEvent): void {
    if (!requireElement(e.target, Element).matches('.ruby-composer-text')) {
      return;
    }
    if (e.isComposing || e.keyCode === IME_KEY_CODE) {
      if (e.key === 'Enter') {
        e.stopImmediatePropagation();
      }
      return;
    }
    if (!this.routeTriggerKey(e) && e.key === 'Enter' && !e.shiftKey && !e.altKey) {
      this.onEnter(e);
    }
  }

  /** Gives a list key to the app while a trigger is open. Returns whether it took the key. */
  private routeTriggerKey(e: KeyboardEvent): boolean {
    const open = this.openTrigger;
    const plain = !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey;
    if (!open || !plain || !TRIGGER_KEYS.has(e.key)) {
      return false;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
    this.triggerKeydown.emit(e);
    if (e.key === 'Escape') {
      this.dismissedAt = open.range.start;
      this.setTrigger(null);
    }
    return true;
  }

  private onEnter(e: KeyboardEvent): void {
    e.stopImmediatePropagation();
    const mod = e.ctrlKey || e.metaKey;
    // An Enter that does not send adds its line natively.
    if (this.submitOn() === 'enter' ? !mod : mod) {
      e.preventDefault();
      this.submit();
    }
  }

  /**
   * Replaces the open trigger's word with `text` (say `@Ada ` for a picked person) and puts the
   * caret after it. Does nothing when no trigger is open.
   */
  replaceTrigger(text: string): void {
    const open = this.openTrigger;
    if (!open) {
      return;
    }
    const area = this.textRef().nativeElement;
    area.setRangeText(text, open.range.start, open.range.end, 'end');
    // The primitive writes the same text back in its next effect; an unchanged value keeps the caret.
    this.composer().setPrompt(area.value);
    area.focus();
    this.readTrigger();
  }

  protected onSendClick(): void {
    if (this.streaming()) {
      this.stop.emit();
    } else {
      this.submit();
    }
  }

  private submit(): void {
    const composer = this.composer();
    if (this.streaming() || this.disabled() || !composer.hasPrompt()) {
      return;
    }
    const text = composer.prompt();
    const height = this.textRef().nativeElement.offsetHeight;
    // The primitive emits `send` and clears the text. It scrolls to where the bottom is now; the
    // thread goes on to the message this send adds.
    composer.submitPrompt();
    if (this.thread) {
      this.thread.toLatest();
      this.shrinkOverThread(height);
    }
    if (this.clearOnSend()) {
      this.setTrigger(null);
    } else {
      composer.setPrompt(text);
    }
  }

  /**
   * The text box eases down to one line after a send. The thread takes its final height at once and
   * the composer shrinks over it: a list that grew along would slide back down under the new message.
   */
  private shrinkOverThread(from: number): void {
    afterNextRender(
      {
        // The text box fits itself in this phase too, before this runs.
        read: () => {
          const shrunk = from - parseFloat(this.textRef().nativeElement.style.height);
          if (shrunk >= 1 && !this.motion.instant()) {
            this.host.animate([{ marginTop: `${-shrunk}px` }, { marginTop: '0px' }], {
              duration: this.motion.ms(RUBY_DURATION.move),
              easing: RUBY_EASE.out,
            });
          }
        },
      },
      { injector: this.injector },
    );
  }

  private readTrigger(): void {
    const area = this.textRef().nativeElement;
    const found = findComposerTrigger(
      area.value,
      area.selectionStart,
      area.selectionEnd,
      this.triggers(),
    );
    if (found?.range.start !== this.dismissedAt) {
      this.dismissedAt = null;
    }
    this.setTrigger(found && found.range.start === this.dismissedAt ? null : found);
  }

  private setTrigger(next: RubyComposerTrigger | null): void {
    if (sameTrigger(this.openTrigger, next)) {
      return;
    }
    this.openTrigger = next;
    this.trigger.emit(next);
  }

  /** Pasted files go to `attach`; text that came with them still pastes. */
  protected onPaste(event: ClipboardEvent): void {
    const data = event.clipboardData;
    if (this.disabled()) {
      return;
    }
    const files = Array.from(data?.files ?? []);
    if (files.length === 0) {
      return;
    }
    if (data?.types.includes('text/plain') !== true) {
      event.preventDefault();
    }
    this.attach.emit(files);
  }

  protected onDrag(event: DragEvent): void {
    if (this.disabled() || event.dataTransfer?.types.includes('Files') !== true) {
      return;
    }
    event.preventDefault();
    const { dataTransfer } = event;
    dataTransfer.dropEffect = 'copy';
    this.dropping.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    if (!requireElement(event.currentTarget, Element).contains(relatedNode(event.relatedTarget))) {
      this.dropping.set(false);
    }
  }

  protected onDrop(event: DragEvent): void {
    this.dropping.set(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (this.disabled() || files.length === 0) {
      return;
    }
    event.preventDefault();
    this.attach.emit(files);
    this.focus();
  }

  /** A click on the frame's empty space lands in the text box, as in a field. */
  protected focusText(event: MouseEvent): void {
    if (
      !requireElement(event.target, Element).closest(
        'button, a, input, textarea, [tabindex], [role="combobox"]',
      )
    ) {
      this.focus();
    }
  }
}

export const RubyPromptComposerImports = [RubyPromptComposer, RubyAttachment] as const;
