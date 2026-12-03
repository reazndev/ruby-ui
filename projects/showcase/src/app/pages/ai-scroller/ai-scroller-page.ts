import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RuButton, RuMessage, RuMessageScroller, RuSwitch, RuThread } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

const STEPS = ['Resolving packages', 'Compiling ui', 'Compiling showcase', 'Bundling styles', 'Writing chunks', 'Generating API docs', 'Checking budgets', 'Uploading assets', 'Warming the CDN'];

interface Line {
  id: number;
  time: string;
  text: string;
  level: 'info' | 'warn' | 'ok';
}

@Component({
  selector: 'sc-ai-scroller-page',
  imports: [SC_KIT, RuMessageScroller, RuThread, RuMessage, RuButton, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Message scroller"
      lede="Follows new content while you are at the bottom and lets go when you scroll up. The jump control stretches from a round arrow into a pill that counts what arrived meanwhile."
    >
      <sc-section title="Build log">
        <div class="row">
          <ru-switch [checked]="running()" (checkedChange)="toggle($event)">Stream lines</ru-switch>
          <button ruButton size="sm" (click)="burst()">Add 5</button>
        </div>
        <ru-message-scroller class="log" aria-label="Build log">
          @for (l of lines(); track l.id) {
            <div class="line" [attr.data-level]="l.level"><span class="t">{{ l.time }}</span>{{ l.text }}</div>
          }
        </ru-message-scroller>
        <p class="note">Scroll up while lines stream in to see the count.</p>
      </sc-section>

      <sc-section title="In a thread">
        <ru-thread class="chat">
          @for (m of messages(); track m.id) {
            <ru-message [from]="m.from">{{ m.text }}</ru-message>
          }
        </ru-thread>
        <div class="row"><button ruButton size="sm" (click)="reply()">Receive a reply</button></div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .row { display: flex; align-items: center; gap: 10px; width: 100%; }
    .log { width: 100%; height: 260px; margin-top: 10px; border-radius: 16px; background: var(--l-n2-bg); box-shadow: var(--l-n2); }
    .line { padding: 0 10px; color: var(--fg-2); font: 450 12.5px/1.6 ui-monospace, 'SF Mono', Menlo, monospace; }
    .line[data-level='warn'] { color: var(--warning-fg); }
    .line[data-level='ok'] { color: var(--success-fg); }
    .t { color: var(--fg-3); margin-right: 10px; }
    .note { margin: 6px 0 0; color: var(--fg-3); font-size: 12.5px; }
    .chat { width: 100%; height: 300px; }
  `,
})
export class AiScrollerPage {
  protected readonly lines = signal<Line[]>([]);
  protected readonly running = signal(true);
  protected readonly messages = signal(
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      from: (i % 2 ? 'assistant' : 'user') as 'assistant' | 'user',
      text: i % 2 ? 'Sure, here is how the shape engine batches redraws: every shape that resized measures first, then all of them paint, so a frame costs one layout.' : 'How does the engine keep redraws cheap?',
    })),
  );
  private n = 0;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    for (let i = 0; i < 14; i++) this.add();
    this.toggle(true);
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected toggle(on: boolean): void {
    this.running.set(on);
    clearInterval(this.timer);
    if (on) this.timer = setInterval(() => this.add(), 900);
  }

  protected burst(): void {
    for (let i = 0; i < 5; i++) this.add();
  }

  protected reply(): void {
    const id = this.messages().length;
    this.messages.update((m) => [...m, { id, from: 'assistant', text: `Reply ${id}: the jump pill counts this one if you are scrolled up.` }]);
  }

  private add(): void {
    const i = this.n++;
    const s = (i * 7) % 60;
    const line: Line = {
      id: i,
      time: `12:0${Math.floor(i / 60) % 10}:${String(s).padStart(2, '0')}`,
      text: `${STEPS[i % STEPS.length]}${i % 5 === 4 ? ' — 1 warning' : ' … done'}`,
      level: i % 5 === 4 ? 'warn' : i % 9 === 8 ? 'ok' : 'info',
    };
    this.lines.update((l) => [...l.slice(-200), line]);
  }
}
