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
  input,
  output,
  signal,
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
import { rubyArrowUp, rubyMic, rubySquare } from '../icons';
import { RubyAttachment } from './attachment';
import { watchMicLevel } from './mic-level';
import { RubyAnimateHeight } from '../effects/animate-height';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { RubyShape } from '../foundations/shape/shape';
import { relatedNode, requireElement } from '../foundations/targets';
import { cornerNotchShape } from '../layout/kinds';
import { injectRubyLabels } from '../services/labels';

/**
 * - `tray`: a −1 card that sinks one step deeper in a −1 tray; the send button sits in a notch
 *   cut from the card's bottom-right corner, tools along the card's bottom.
 * - `pill`: one −1 pill with tools, text and send in a row; as the text wraps it grows into a
 *   20px card.
 */
export type RubyComposerLayout = 'tray' | 'pill';

/** Bars in the dictation level meter. */
const LEVEL_BARS = 5;

/** Below this width (the container step in docs/design.md) the composer lays out as a pill. */
const PILL_BELOW = 440;

const NOTCH = cornerNotchShape('bottom-right');

/**
 * The prompt box of a chat, on ng-primitives prompt composer: Enter sends, Shift+Enter adds a
 * line, the text grows the box. `ruby-attachment`s go in a row above the text; anything else inside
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
        [disabled]="!streaming() && !composer().hasPrompt()"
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
  readonly placeholder = input(this.labels.promptPlaceholder);
  /** Accessible name of the text box. */
  readonly label = input(this.labels.prompt);
  readonly stop = output<void>();
  /** Show the mic button where the browser can transcribe speech. */
  readonly dictation = input(true, { transform: booleanAttribute });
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
  protected readonly sendButton = computed(() => this.sendRef().nativeElement);
  protected readonly notch = NOTCH;
  protected readonly sendIcon = rubyArrowUp;
  protected readonly stopIcon = rubySquare;
  protected readonly micIcon = rubyMic;
  protected readonly bars = Array.from({ length: LEVEL_BARS }, (_, i) => i);
  /** Files are dragged over the composer. */
  protected readonly dropping = signal(false);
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
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    // Runs before the primitive's own Enter handler on the textarea: hold Enter while an answer
    // streams, and while an IME is composing (Enter then confirms the word, it must not send).
    const guard = (e: KeyboardEvent) => {
      if (
        e.key !== 'Enter' ||
        e.shiftKey ||
        !requireElement(e.target, Element).matches('.ruby-composer-text')
      ) {
        return;
      }
      if (e.isComposing || e.keyCode === 229) {
        e.stopImmediatePropagation();
        return;
      }
      if (this.streaming()) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    host.addEventListener('keydown', guard, { capture: true });
    destroyRef.onDestroy(() => host.removeEventListener('keydown', guard, { capture: true }));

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

  protected onSendClick(): void {
    if (this.streaming()) {
      this.stop.emit();
    } else {
      this.composer().submitPrompt();
    }
  }

  /** Pasted files go to `attach`; text that came with them still pastes. */
  protected onPaste(event: ClipboardEvent): void {
    const data = event.clipboardData;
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
    if (event.dataTransfer?.types.includes('Files') !== true) {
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
    if (files.length === 0) {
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
