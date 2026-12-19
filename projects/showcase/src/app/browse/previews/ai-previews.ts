import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RubyMessage,
  RubyMessageActions,
  type RubyMessageActionsLook,
  RubyReasoning,
  RubyStreamingText,
  RubySuggestion,
  RubySuggestions,
  RubyThread,
  RubyToolCall,
  type RubyToolStatus,
} from '@reazndev/ruby-ui/ai';
import {
  rubyCode,
  rubyFileText,
  rubyGlobe,
  RubyIcon,
  rubyLayers,
  rubyList,
  rubyPaperclip,
} from '@reazndev/ruby-ui/icons';
import { previewLoop, type PreviewStep } from '@showcase/browse/preview';

import { FIT } from './fit';

/** Steps that stream `text` in like a model: one to three words at a time, at an uneven pace. */
function streamSteps(text: string, set: (soFar: string) => void): PreviewStep[] {
  const words = text.match(/\S+\s*/g) ?? [];
  const sizes = [2, 1, 3, 2, 1, 2, 3, 1];
  const cuts: number[] = [];
  for (let at = 0, i = 0; at < words.length; i++) {
    at = Math.min(words.length, at + sizes[i % sizes.length]);
    cuts.push(at);
  }
  return cuts.map((cut, i) => () => {
    set(words.slice(0, cut).join(''));
    return i === cuts.length - 1 ? undefined : 70 + (i % 3) * 40;
  });
}

const QUESTION = 'Where should the composer sit?';
const ANSWER =
  'Ground it on a **−1 tray** and raise the card one step, so send can sit in the notch.';
const THOUGHTS = 'Start with the layers, then the notch.';

/** A question gets its answer: thinking, a tool call, then the reply streams in word by word. */
@Component({
  selector: 'sc-chat-preview',
  imports: [RubyThread, RubyMessage, RubyReasoning, RubyStreamingText, RubyToolCall],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-thread class="fit">
      <ruby-message from="user">{{ question }}</ruby-message>
      <ruby-message [streaming]="streaming()">
        <ruby-reasoning
          [running]="thinking()"
          [seconds]="2"
        >
          <ruby-streaming-text [text]="thoughts" />
        </ruby-reasoning>
        <ruby-tool-call [status]="tool()"
          >Read design.md
          <span rubyToolMeta>{{ tool() === 'running' ? '' : '0.9s' }}</span></ruby-tool-call
        >
        <ruby-streaming-text
          [text]="answer()"
          [streaming]="streaming()"
        />
      </ruby-message>
    </ruby-thread>
  `,
  styles: [
    FIT,
    `
      ruby-thread {
        width: min(100% - 40px, 460px);
        height: calc(100% - 28px);
      }
      ruby-streaming-text {
        font-size: 14px;
      }
    `,
  ],
})
export class ChatPreview {
  protected readonly question = QUESTION;
  protected readonly thoughts = THOUGHTS;
  protected readonly thinking = signal(false);
  protected readonly tool = signal<RubyToolStatus>('done');
  protected readonly answer = signal(ANSWER);
  protected readonly streaming = signal(false);

  constructor() {
    previewLoop([
      () => {
        this.answer.set(ANSWER);
        this.streaming.set(false);
      },
      () => {
        this.answer.set('');
        this.streaming.set(true);
        this.thinking.set(true);
        this.tool.set('running');
        return 1400;
      },
      () => {
        this.tool.set('done');
        return 700;
      },
      () => {
        this.thinking.set(false);
        return 500;
      },
      ...streamSteps(ANSWER, (t) => this.answer.set(t)),
      () => {
        this.streaming.set(false);
        return 1600;
      },
    ]);
  }
}

const REPLY = 'Raise the user bubble one step; answers sit on the ground.';

/** The answer's actions in both looks, with a rating given and taken back. */
@Component({
  selector: 'sc-message-preview',
  imports: [RubyThread, RubyMessage, RubyMessageActions, RubyStreamingText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-thread class="fit">
      <ruby-message from="user">Which layer for messages?</ruby-message>
      <ruby-message class="shown">
        <ruby-streaming-text [text]="reply" />
        <ruby-message-actions
          [look]="look()"
          [text]="reply"
          [rating]="rating()"
        />
      </ruby-message>
    </ruby-thread>
  `,
  styles: [
    FIT,
    `
      ruby-thread {
        width: calc(100% - 28px);
        height: calc(100% - 28px);
      }
      ruby-streaming-text {
        font-size: 14px;
      }
      ruby-message.shown > ruby-message-actions {
        opacity: 1;
      }
    `,
  ],
})
export class MessagePreview {
  protected readonly reply = REPLY;
  protected readonly look = signal<RubyMessageActionsLook>('tray');
  protected readonly rating = signal<'up' | 'down' | null>(null);

  constructor() {
    previewLoop([
      () => {
        this.look.set('tray');
        this.rating.set(null);
      },
      () => this.rating.set('up'),
      () => {
        this.look.set('quiet');
        this.rating.set(null);
      },
      () => this.rating.set('down'),
    ]);
  }
}

const STREAM =
  'New words come in from a soft blur, one by one. Words already on screen never move or re-render.';

/** An answer streams in: each new word arrives from a soft blur, the rest stay put. */
@Component({
  selector: 'sc-streaming-preview',
  imports: [RubyStreamingText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-streaming-text
    [text]="text()"
    [streaming]="streaming()"
  />`,
  styles:
    ':host { width: min(100%, 250px); align-self: start; margin-top: 12px; } ruby-streaming-text { font-size: 14px; }',
})
export class StreamingPreview {
  protected readonly text = signal(STREAM);
  protected readonly streaming = signal(false);

  constructor() {
    previewLoop([
      () => {
        this.text.set(STREAM);
        this.streaming.set(false);
      },
      () => {
        this.text.set('');
        this.streaming.set(true);
        return 300;
      },
      ...streamSteps(STREAM, (t) => this.text.set(t)),
      () => {
        this.streaming.set(false);
        return 1600;
      },
    ]);
  }
}

const TOOLS = [
  { label: 'Read design.md', meta: '0.9s' },
  { label: 'Searched docs', meta: '4 results' },
  { label: 'Ran the build', meta: '12.4s' },
];

/** The dot scanner runs while it thinks; tool calls spin, then check off or fail. */
@Component({
  selector: 'sc-reasoning-preview',
  imports: [RubyReasoning, RubyStreamingText, RubyToolCall],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-reasoning
      [running]="thinking()"
      [seconds]="4"
    >
      <ruby-streaming-text [text]="thoughts" />
    </ruby-reasoning>
    <div class="tools">
      @for (t of tools; track t.label; let i = $index) {
        <ruby-tool-call [status]="statuses()[i]"
          >{{ t.label }}
          <span rubyToolMeta>{{ statuses()[i] === 'running' ? '' : t.meta }}</span></ruby-tool-call
        >
      }
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 8px;
      width: min(100%, 250px);
    }
    .tools {
      display: grid;
      gap: 2px;
    }
  `,
})
export class ReasoningPreview {
  protected readonly tools = TOOLS;
  protected readonly thoughts = THOUGHTS;
  protected readonly thinking = signal(false);
  protected readonly statuses = signal<RubyToolStatus[]>(['done', 'done', 'error']);

  constructor() {
    const settle = (i: number, status: RubyToolStatus) => () => {
      this.statuses.update((s) => s.map((x, j) => (j === i ? status : x)));
      return 900;
    };
    previewLoop([
      () => {
        this.thinking.set(false);
        this.statuses.set(['done', 'done', 'error']);
      },
      () => {
        this.thinking.set(true);
        this.statuses.set(['running', 'running', 'running']);
        return 1200;
      },
      settle(0, 'done'),
      settle(1, 'done'),
      () => {
        settle(2, 'error')();
        this.thinking.set(false);
      },
    ]);
  }
}

const STARTERS = [
  [
    { icon: rubyList, label: 'Summarize', prompt: 'Summarize this thread in five bullets.' },
    { icon: rubyGlobe, label: 'Translate', prompt: 'Translate the last answer to German.' },
    { icon: rubyCode, label: 'Explain code', prompt: 'Explain what this function does.' },
  ],
  [
    {
      icon: rubyPaperclip,
      label: 'Attachments',
      prompt: 'How should the composer handle attachments?',
    },
    { icon: rubyLayers, label: 'Layers', prompt: 'Which layer should a floating composer use?' },
    { icon: rubyFileText, label: 'Write docs', prompt: 'Draft the docs for the composer.' },
  ],
];

/** Starter prompts stagger in as pill chips; a new chat brings a new set. */
@Component({
  selector: 'sc-suggestions-preview',
  imports: [RubyThread, RubySuggestions, RubySuggestion, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-thread>
      @for (set of shown(); track set.key) {
        <ruby-suggestions>
          @for (s of set.items; track s.label) {
            <button [rubySuggestion]="s.prompt"><ruby-icon [icon]="s.icon" />{{ s.label }}</button>
          }
        </ruby-suggestions>
      }
    </ruby-thread>
  `,
  styles: `
    :host {
      width: min(100%, 260px);
    }
    ruby-suggestions {
      justify-content: center;
    }
  `,
})
export class SuggestionsPreview {
  private readonly key = signal(0);
  protected readonly shown = computed(() => [
    { key: this.key(), items: STARTERS[this.key() % STARTERS.length] },
  ]);

  constructor() {
    previewLoop(STARTERS.map(() => () => this.key.update((k) => k + 1)));
  }
}
