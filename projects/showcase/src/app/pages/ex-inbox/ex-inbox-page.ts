import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  RU_TABS,
  RuAvatar,
  RuBreakpoints,
  RuBadge,
  RuEmptyState,
  RuFileItem,
  RuFileList,
  RuIcon,
  RuIconButton,
  RuMessage,
  RuMessageActions,
  RuOption,
  RuPromptComposer,
  RuRelativeTimePipe,
  RuSelectableList,
  RuSidebarTrigger,
  RuStreamingText,
  RuThread,
  RuAutoSkeleton,
  skeletonSamples,
  ruRefreshCw,
  ruArrowLeft,
  ruFile,
  ruMenu,
  ruMessageSquare,
  ruPaperclip,
} from '@reazndev/ruby-ui';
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
    RU_TABS,
    RuAvatar,
    RuBadge,
    RuEmptyState,
    RuFileItem,
    RuFileList,
    RuIcon,
    RuIconButton,
    RuMessage,
    RuMessageActions,
    RuOption,
    RuPromptComposer,
    RuRelativeTimePipe,
    RuSelectableList,
    RuSidebarTrigger,
    RuStreamingText,
    RuThread,
    RuAutoSkeleton,
  ],
  providers: [ChatDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-ex-shell active="Inbox">
      <div class="inbox" [attr.data-view]="view()">
        @if (view() !== 'thread') {
          <section class="list" aria-label="Conversations">
            <header class="head">
              <button ruIconButton ruSidebarTrigger [icon]="icons.menu" aria-label="Open navigation"></button>
              <h1>Inbox</h1>
              <button ruIconButton [icon]="icons.reload" aria-label="Reload" [disabled]="!loaded()" (click)="load()"></button>
            </header>
            <ru-selectable-list
              look="thumb"
              [multiple]="false"
              [value]="picked()"
              (valueChange)="open($event[0])"
              aria-label="Conversations"
              [ruSkeleton]="!loaded()"
            >
              @for (c of listed(); track c.id) {
                <div ruOption [value]="c.id">
                  <ru-avatar ruOptionLead [name]="c.name" [size]="32" [status]="c.status" />
                  <span ruOptionLabel [class.unread]="c.unread">{{ c.name }}</span>
                  <span ruOptionHint>{{ c.preview }}</span>
                  <span ruMeta class="meta">
                    <time>{{ at(c) | ruRelativeTime }}</time>
                    @if (c.unread) {
                      <ru-badge [count]="c.unread" tone="accent" />
                    }
                  </span>
                </div>
              }
            </ru-selectable-list>
          </section>
        }

        @if (view() !== 'list') {
          <section class="pane" [attr.aria-label]="current()?.name ?? 'Conversation'">
            @if (current(); as c) {
              <header class="head">
                @if (narrow()) {
                  <button ruIconButton round [icon]="icons.back" aria-label="Back to inbox" (click)="close()"></button>
                }
                <ru-avatar [name]="c.name" [size]="28" [status]="c.status" />
                <h2>{{ c.name }}</h2>
              </header>
              <ru-tabs fill [(value)]="tab">
                <ru-tab-list aria-label="Conversation">
                  <button ruTab value="messages"><ru-icon [icon]="icons.messages" />Messages</button>
                  <button ruTab value="files"><ru-icon [icon]="icons.file" />Files</button>
                </ru-tab-list>
                <div ruTabPanel value="messages">
                  <ru-thread class="thread">
                    @for (m of chat.messages(); track m.id) {
                      <ru-message [from]="m.from" [streaming]="!!m.streaming">
                        @if (m.from === 'user') {
                          {{ m.text }}
                        } @else {
                          <ru-streaming-text [text]="m.text" [streaming]="!!m.streaming" />
                        }
                        <ru-message-actions [text]="m.text" [actions]="m.from === 'user' ? ['copy'] : ['copy', 'retry', 'rate']" (retry)="chat.retry(m.id)" />
                      </ru-message>
                    }
                    <ru-prompt-composer ruThreadFooter [streaming]="chat.busy()" placeholder="Reply" (send)="send($event)" (stop)="chat.stop()">
                      <button ruIconButton round [icon]="icons.clip" aria-label="Attach a file" (click)="chat.attach()"></button>
                    </ru-prompt-composer>
                  </ru-thread>
                </div>
                <div ruTabPanel value="files">
                  @if (c.files.length) {
                    <ru-file-list>
                      @for (f of c.files; track f.name) {
                        <ru-file-item [name]="f.name" [size]="f.size" />
                      }
                    </ru-file-list>
                  } @else {
                    <ru-empty-state [icon]="icons.file" text="No files yet" />
                  }
                </div>
              </ru-tabs>
            } @else {
              <ru-empty-state class="none" [icon]="icons.messages" text="Pick a conversation" />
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
  protected readonly narrow = inject(RuBreakpoints).isNarrowShell;
  protected readonly icons = { back: ruArrowLeft, menu: ruMenu, messages: ruMessageSquare, file: ruFile, clip: ruPaperclip, reload: ruRefreshCw };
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
