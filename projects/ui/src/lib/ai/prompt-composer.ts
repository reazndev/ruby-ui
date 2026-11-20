import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgpPromptComposer, NgpPromptComposerInput, injectPromptComposerState } from 'ng-primitives/ai';
import { RuShape } from '../foundations/shape';
import { RuIconButton } from '../actions/button';
import { RuTextarea } from '../fields/field';
import { cornerNotchShape } from '../layout/kinds';
import { ruArrowUp, ruSquare } from '../icons';
import { RuAttachment } from './attachment';

/**
 * - `tray`: a raised card in a −2 tray; the send button sits in a notch cut from the card's
 *   bottom-right corner, tools along the card's bottom.
 * - `pill`: one raised pill with tools, text and send in a row; as the text wraps it grows into a
 *   20px card.
 */
export type RuComposerLayout = 'tray' | 'pill';

/** Below this width (the container step in docs/design.md) the composer lays out as a pill. */
const PILL_BELOW = 440;

const NOTCH = cornerNotchShape('bottom-right');

/**
 * The prompt box of a chat, on ng-primitives prompt composer: Enter sends, Shift+Enter adds a
 * line, the text grows the box. `ru-attachment`s go in a row above the text; anything else inside
 * (attach button, model picker) goes in the tools slot. While `streaming`, the send button morphs
 * into a stop button and Enter does nothing. Inside `ru-thread`, suggestions fill it and sending
 * scrolls the thread to the bottom.
 *
 * It picks its layout from its own width: the notched tray when there is room, the growing pill
 * below 440px. `look` forces either one; `layout()` says which one shows.
 *
 *   <ru-prompt-composer #composer [streaming]="busy()" (send)="ask($event)" (stop)="cancel()" (attach)="add($event)">
 *     @for (f of files(); track f.id) { <ru-attachment [name]="f.name" (removed)="drop(f)" /> }
 *     <button ruIconButton round [icon]="ruPaperclip" aria-label="Attach"></button>
 *     @if (composer.layout() === 'tray') {
 *       <ru-select look="quiet" [options]="models" [(value)]="model" aria-label="Model" />
 *     }
 *   </ru-prompt-composer>
 */
@Component({
  selector: 'ru-prompt-composer',
  exportAs: 'ruPromptComposer',
  imports: [NgpPromptComposerInput, RuTextarea, RuShape, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpPromptComposer, outputs: ['ngpPromptComposerSubmit: send'] }, RuShape],
  host: {
    class: 'ru-composer',
    '[attr.data-look]': 'layout()',
    '[attr.data-layer]': 'layout() === "tray" ? -2 : null',
    '[attr.data-streaming]': 'streaming() ? "" : null',
    '[attr.data-attached]': 'attachments().length ? "" : null',
  },
  template: `
    <div
      class="ru-composer-frame"
      [ruShape]="layout() === 'tray' ? notch : ''"
      [ruShapeTarget]="layout() === 'tray' ? sendButton() : null"
      data-layer="1"
      data-paint="surface"
      (click)="focusText($event)"
    >
      <div class="ru-composer-files"><ng-content select="ru-attachment" /></div>
      <textarea
        #text
        class="ru-composer-text"
        ngpPromptComposerInput
        ruTextarea
        [attr.placeholder]="placeholder()"
        [attr.aria-label]="label()"
        (paste)="onPaste($event)"
      ></textarea>
      <div class="ru-composer-tools"><ng-content /></div>
      <button
        #send
        ruIconButton
        round
        class="ru-composer-send"
        variant="primary"
        [size]="layout() === 'tray' ? 'lg' : 'md'"
        [icon]="streaming() ? stopIcon : sendIcon"
        [aria-label]="streaming() ? 'Stop' : 'Send'"
        [disabled]="!streaming() && !composer().hasPrompt()"
        (click)="onSendClick()"
      ></button>
    </div>
  `,
  styleUrl: './prompt-composer.scss',
})
export class RuPromptComposer {
  /** `auto` follows the composer's width; `tray` or `pill` holds that layout at any width. */
  readonly look = input<RuComposerLayout | 'auto'>('auto');
  /** An answer is streaming: send becomes stop and Enter does nothing. */
  readonly streaming = input(false, { transform: booleanAttribute });
  readonly placeholder = input('Ask anything');
  /** Accessible name of the text box. */
  readonly label = input('Prompt');
  readonly stop = output<void>();
  /** Files pasted into the text box (a screenshot, say), for the app to attach. */
  readonly attach = output<File[]>();

  private readonly width = signal<number | null>(null);
  /** The layout on screen. */
  readonly layout = computed<RuComposerLayout>(() => {
    const look = this.look();
    if (look !== 'auto') return look;
    const width = this.width();
    return width !== null && width < PILL_BELOW ? 'pill' : 'tray';
  });

  protected readonly composer = injectPromptComposerState();
  protected readonly attachments = contentChildren(RuAttachment);
  protected readonly sendButton = computed(() => this.sendRef().nativeElement);
  protected readonly notch = NOTCH;
  protected readonly sendIcon = ruArrowUp;
  protected readonly stopIcon = ruSquare;
  private readonly sendRef = viewChild.required('send', { read: ElementRef<HTMLButtonElement> });
  private readonly textRef = viewChild.required('text', { read: ElementRef<HTMLTextAreaElement> });

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    // Runs before the primitive's own Enter handler on the textarea: hold Enter while an answer
    // streams, and while an IME is composing (Enter then confirms the word, it must not send).
    const guard = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.shiftKey || !(e.target as Element).matches('.ru-composer-text')) return;
      if (e.isComposing || e.keyCode === 229) return e.stopImmediatePropagation();
      if (this.streaming()) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    host.addEventListener('keydown', guard, { capture: true });
    destroyRef.onDestroy(() => host.removeEventListener('keydown', guard, { capture: true }));

    // The text box fits its height when its text changes. A new width or layout wraps the same
    // text anew (and the pill pads it differently), so fit it again then.
    afterRenderEffect({
      write: () => {
        this.width();
        this.layout();
        const text = this.textRef().nativeElement;
        text.style.height = 'auto';
        text.style.height = `${text.scrollHeight}px`;
      },
    });

    // The first width is read in the render that creates the composer, so a phone never paints
    // the tray first.
    afterNextRender({
      earlyRead: () => host.getBoundingClientRect().width,
      write: (width) => {
        this.width.set(width);
        const observer = new ResizeObserver(([entry]) => this.width.set(entry.borderBoxSize[0]?.inlineSize ?? entry.contentRect.width));
        observer.observe(host);
        destroyRef.onDestroy(() => observer.disconnect());
      },
    });
  }

  /** Moves focus to the text box. */
  focus(): void {
    this.textRef().nativeElement.focus();
  }

  protected onSendClick(): void {
    if (this.streaming()) this.stop.emit();
    else this.composer().submitPrompt();
  }

  /** Pasted files go to `attach`; text that came with them still pastes. */
  protected onPaste(event: ClipboardEvent): void {
    const data = event.clipboardData;
    const files = Array.from(data?.files ?? []);
    if (!files.length) return;
    if (!data?.types.includes('text/plain')) event.preventDefault();
    this.attach.emit(files);
  }

  /** A click on the frame's empty space lands in the text box, as in a field. */
  protected focusText(event: MouseEvent): void {
    if (!(event.target as Element).closest('button, a, input, textarea, [tabindex], [role="combobox"]')) this.focus();
  }
}
