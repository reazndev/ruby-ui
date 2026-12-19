import { computed, Injectable, type OnDestroy, signal } from '@angular/core';
import { type RubyToolStatus } from '@reazndev/ruby-ui/ai';

import { DEMO_ANSWER, DEMO_THOUGHTS, type FakeStream, fakeStream, wait } from './ai';

export interface DemoTool {
  readonly label: string;
  readonly meta: string;
  readonly status: RubyToolStatus;
}

export interface DemoMessage {
  readonly id: number;
  readonly from: 'user' | 'assistant';
  readonly text: string;
  readonly streaming?: boolean;
  readonly thoughts?: string;
  readonly thinking?: boolean;
  readonly tools?: readonly DemoTool[];
}

const FILES = ['brief.pdf', 'screenshot.png', 'composer.ts', 'notes.md'];

/**
 * A fake chat for the showcase: asking plays a reasoning stream, two tool calls and a streamed
 * answer, all with model-like timing. One instance per demo (provide it on the component).
 */
@Injectable()
export class ChatDemo implements OnDestroy {
  readonly messages = signal<readonly DemoMessage[]>([]);
  readonly files = signal<ReadonlyArray<{ id: number; name: string }>>([]);
  readonly busy = computed(() => this.messages().some((m) => m.streaming === true));
  private id = 0;
  private stream?: FakeStream;
  private run = 0;

  seed(history: ReadonlyArray<Omit<DemoMessage, 'id'>>): this {
    this.messages.set(history.map((m) => ({ ...m, id: this.id++ })));
    return this;
  }

  /** Attaches the named files, or a sample file when none are given. */
  attach(names: readonly string[] = [FILES[this.id % FILES.length]]): void {
    this.files.update((f) => [...f, ...names.map((name) => ({ id: this.id++, name }))]);
  }

  detach(id: number): void {
    this.files.update((f) => f.filter((x) => x.id !== id));
  }

  /** Plays a full answer to `prompt`. `steps: false` skips reasoning and tools. */
  async ask(prompt: string, { steps = true, answer = DEMO_ANSWER } = {}): Promise<void> {
    const run = ++this.run;
    const live = () => run === this.run;
    this.files.set([]);
    const id = this.id + 1;
    this.messages.update((list) => [
      ...list,
      { id: this.id++, from: 'user', text: prompt },
      {
        id: this.id++,
        from: 'assistant',
        text: '',
        streaming: true,
        ...(steps && { thoughts: '', thinking: true, tools: [] }),
      },
    ]);
    const patch = (p: Partial<DemoMessage>) =>
      this.messages.update((list) => list.map((m) => (m.id === id ? { ...m, ...p } : m)));

    if (steps) {
      this.stream = fakeStream(DEMO_THOUGHTS, (t) => patch({ thoughts: t }), 1.3);
      await this.stream.done;
      if (!live()) {
        return;
      }
      patch({ thinking: false });
      for (const [label, meta, ms] of [
        ['Read design.md', '0.9s', 900],
        ['Searched components', '4 results', 1200],
      ] as const) {
        const tools = this.messages().find((m) => m.id === id)?.tools ?? [];
        patch({ tools: [...tools, { label, meta: '', status: 'running' }] });
        await wait(ms);
        if (!live()) {
          return;
        }
        patch({ tools: tools.concat({ label, meta, status: 'done' }) });
      }
    }
    this.stream = fakeStream(answer, (t) => patch({ text: t }));
    await this.stream.done;
    if (live()) {
      patch({ streaming: false });
    }
  }

  /** Stops whatever is streaming and keeps what arrived. */
  stop(): void {
    this.run++;
    this.stream?.stop();
    this.messages.update((list) =>
      list.map((m) =>
        m.streaming === true
          ? {
              ...m,
              streaming: false,
              thinking: false,
              tools: m.tools?.map((t) =>
                t.status === 'running' ? { ...t, status: 'error' as const } : t,
              ),
            }
          : m,
      ),
    );
  }

  ngOnDestroy(): void {
    this.stop();
  }

  /** Asks the question before `id` again, replacing the answer. */
  retry(id: number): void {
    const list = this.messages();
    const at = list.findIndex((m) => m.id === id);
    if (at <= 0) {
      return;
    }
    const prompt = list[at - 1].text;
    if (prompt === '') {
      return;
    }
    this.stop();
    this.messages.set(list.slice(0, at - 1));
    this.ask(prompt).catch(reportError);
  }
}

export const DEMO_HISTORY: ReadonlyArray<Omit<DemoMessage, 'id'>> = [
  { from: 'user', text: 'What makes a control feel tactile?' },
  {
    from: 'assistant',
    text: `Three things carry most of it:

1. **Depth.** A gradient cap with a top highlight, and a soft drop shadow.
2. **Response.** Hover pushes the control back a little; press pushes it further.
3. **Motion.** One speed setting controls every transition.

Keep borders for when spacing and type can't do the job.`,
  },
];
