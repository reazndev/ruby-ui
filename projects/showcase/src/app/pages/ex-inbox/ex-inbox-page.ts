import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import {
  RubyMessage,
  RubyMessageActions,
  RubyPromptComposer,
  RubyStreamingText,
  RubyThread,
} from '@reazndev/ruby-ui/ai';
import { RubyOption, RubyRelativeTimePipe, RubySelectableList } from '@reazndev/ruby-ui/data';
import { RubyAvatar, RubyBadge } from '@reazndev/ruby-ui/display';
import { RubyEmptyState, RubyAutoSkeleton, skeletonSamples } from '@reazndev/ruby-ui/feedback';
import { RubyFileItem, RubyFileList } from '@reazndev/ruby-ui/fields';
import {
  RubyIcon,
  rubyRefreshCw,
  rubyArrowLeft,
  rubyFile,
  rubyMenu,
  rubyMessageSquare,
  rubyPaperclip,
} from '@reazndev/ruby-ui/icons';
import { RubyTabsImports, RubySidebarTrigger } from '@reazndev/ruby-ui/navigation';
import { RubyBreakpoints } from '@reazndev/ruby-ui/services';
import { REVIEWER } from '../demo-people';
import { DEMO_SHORT } from '../ai-shared/ai';
import { ChatDemo } from '../ai-shared/chat-demo';
import { ScExShell } from '../ex-shared/ex-shell';
import { CONVERSATIONS, Conversation } from './inbox-data';

/** Rows the list lays out while it loads; their text sets the bone lengths. */
const SAMPLES = skeletonSamples(5, (i): Conversation => ({
  id: `sample-${i}`,
  name: REVIEWER.name,
  preview: 'A short line from the last message',
  ago: 5,
  unread: 0,
  status: null,
  files: [],
  history: [],
}));

/** Fixed at load, so relative times read the same in every screenshot of a session. */
const NOW = Date.now();

@Component({
  selector: 'sc-ex-inbox-page',
  imports: [
    ScExShell,
    RubyTabsImports,
    RubyAvatar,
    RubyBadge,
    RubyEmptyState,
    RubyFileItem,
    RubyFileList,
    RubyIcon,
    RubyIconButton,
    RubyMessage,
    RubyMessageActions,
    RubyOption,
    RubyPromptComposer,
    RubyRelativeTimePipe,
    RubySelectableList,
    RubySidebarTrigger,
    RubyStreamingText,
    RubyThread,
    RubyAutoSkeleton,
  ],
  providers: [ChatDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-ex-shell active="Inbox">
      <div class="inbox" [attr.data-view]="view()">
        @if (view() !== 'thread') {
          <section class="list" aria-label="Conversations">
            <header class="head">
              <button
                rubyIconButton
                rubySidebarTrigger
                [icon]="icons.menu"
                aria-label="Open navigation"></button>
              <h1>Inbox</h1>
              <button
                rubyIconButton
                [icon]="icons.reload"
                aria-label="Reload"
                [disabled]="!loaded()"
                (click)="load()"></button>
            </header>
            <ruby-selectable-list
              look="thumb"
              [multiple]="false"
              [value]="picked()"
              (valueChange)="open($event[0])"
              aria-label="Conversations"
              [rubySkeleton]="!loaded()"
            >
              @for (c of listed(); track c.id) {
                <div rubyOption [value]="c.id">
                  <ruby-avatar
                    rubyOptionLead
                    [name]="c.name"
                    [size]="32"
                    [status]="c.status" />
                  <span rubyOptionLabel [class.unread]="c.unread">{{ c.name }}</span>
                  <span rubyOptionHint>{{ c.preview }}</span>
                  <span rubyMeta class="meta">
                    <time>{{ at(c) | rubyRelativeTime }}</time>
                    @if (c.unread) {
                      <ruby-badge [count]="c.unread" tone="accent" />
                    }
                  </span>
                </div>
              }
            </ruby-selectable-list>
          </section>
        }

        @if (view() !== 'list') {
          <section class="pane" [attr.aria-label]="current()?.name ?? 'Conversation'">
            @if (current(); as c) {
              <header class="head">
                @if (narrow()) {
                  <button
                    rubyIconButton
                    round
                    [icon]="icons.back"
                    aria-label="Back to inbox"
                    (click)="close()"></button>
                }
                <ruby-avatar [name]="c.name" [size]="28" [status]="c.status" />
                <h2>{{ c.name }}</h2>
              </header>
              <ruby-tabs fill [(value)]="tab">
                <ruby-tab-list aria-label="Conversation">
                  <button rubyTab value="messages"><ruby-icon [icon]="icons.messages" />Messages</button>
                  <button rubyTab value="files"><ruby-icon [icon]="icons.file" />Files</button>
                </ruby-tab-list>
                <div rubyTabPanel value="messages">
                  <ruby-thread class="thread">
                    @for (m of chat.messages(); track m.id) {
                      <ruby-message [from]="m.from" [streaming]="!!m.streaming">
                        @if (m.from === 'user') {
                          {{ m.text }}
                        } @else {
                          <ruby-streaming-text [text]="m.text" [streaming]="!!m.streaming" />
                        }
                        <ruby-message-actions [text]="m.text" [actions]="m.from === 'user' ? ['copy'] : ['copy', 'retry', 'rate']" (retry)="chat.retry(m.id)" />
                      </ruby-message>
                    }
                    <ruby-prompt-composer
                      rubyThreadFooter
                      [streaming]="chat.busy()"
                      placeholder="Reply"
                      (send)="send($event)"
                      (stop)="chat.stop()">
                      <button
                        rubyIconButton
                        round
                        [icon]="icons.clip"
                        aria-label="Attach a file"
                        (click)="chat.attach()"></button>
                    </ruby-prompt-composer>
                  </ruby-thread>
                </div>
                <div rubyTabPanel value="files">
                  @if (c.files.length) {
                    <ruby-file-list>
                      @for (f of c.files; track f.name) {
                        <ruby-file-item [name]="f.name" [size]="f.size" />
                      }
                    </ruby-file-list>
                  } @else {
                    <ruby-empty-state [icon]="icons.file" text="No files yet" />
                  }
                </div>
              </ruby-tabs>
            } @else {
              <ruby-empty-state class="none" [icon]="icons.messages" text="Pick a conversation" />
            }
          </section>
        }
      </div>
    </sc-ex-shell>
  `,
  styles: `
    :host { display: block; }
    .inbox {
      display: grid;
      grid-template-columns: minmax(240px, 300px) minmax(0, 1fr);
      gap: 20px;
      height: max(560px, calc(100dvh - 160px));
    }
    .inbox:not([data-view='both']) { grid-template-columns: minmax(0, 1fr); }
    .list { display: flex; flex-direction: column; gap: 12px; min-height: 0; overflow-y: auto; }
    .head { display: flex; align-items: center; gap: 8px; }
    h1 { flex: 1; }
    h1 { margin: 0; font-size: 22px; font-weight: 650; letter-spacing: -0.01em; }
    .unread { font-weight: 650; }
    .meta { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; color: var(--fg-3); font-size: 11px; }
    .pane { display: flex; flex-direction: column; gap: 12px; min-width: 0; min-height: 0; }
    .head { display: flex; align-items: center; gap: 10px; min-height: 36px; }
    .head h2 { margin: 0; font-size: 15px; font-weight: 600; }
    .thread { flex: 1; min-height: 0; }
    .none { margin: auto; }
  `,
})
export class ExInboxPage {
  protected readonly chat = inject(ChatDemo);
  protected readonly narrow = inject(RubyBreakpoints).isNarrowShell;
  protected readonly icons = { back: rubyArrowLeft, menu: rubyMenu, messages: rubyMessageSquare, file: rubyFile, clip: rubyPaperclip, reload: rubyRefreshCw };
  /** Null while the list loads. */
  private readonly conversations = signal<readonly Conversation[] | null>(null);
  protected readonly loaded = computed(() => this.conversations() !== null);
  protected readonly listed = computed(() => this.conversations() ?? SAMPLES);
  protected readonly picked = signal<string[]>([]);
  protected readonly tab = signal('messages');
  protected readonly current = computed(() => this.conversations()?.find((c) => c.id === this.picked()[0]) ?? null);
  /** Wide screens show both panes; phones show the list or the open thread. */
  protected readonly view = computed(() => (!this.narrow() ? 'both' : this.current() ? 'thread' : 'list'));
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.load();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** A fake fetch of the conversations. */
  protected load(): void {
    this.conversations.set(null);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.conversations.set(CONVERSATIONS), 900);
  }

  protected at(c: Conversation): number {
    return NOW - c.ago * 60_000;
  }

  protected open(id: string | undefined): void {
    if (!id) return;
    const all = this.conversations();
    const c = all?.find((x) => x.id === id);
    if (!all || !c) return;
    this.picked.set([id]);
    this.tab.set('messages');
    this.chat.stop();
    this.chat.seed(c.history);
    this.conversations.set(all.map((x) => (x.id === id ? { ...x, unread: 0 } : x)));
  }

  protected close(): void {
    this.chat.stop();
    this.picked.set([]);
  }

  protected send(prompt: string): void {
    this.chat.ask(prompt, { steps: false, answer: DEMO_SHORT });
  }
}
