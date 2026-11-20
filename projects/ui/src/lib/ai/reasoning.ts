import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuCollapsible, RuCollapsibleContent, RuCollapsibleTrigger } from '../display/collapsible';
import { RuContentSwap } from '../effects/content-swap';
import { RuTextShimmer } from '../effects/text-shimmer';
import { RuDotLoader } from '../dot-matrix/dot-loader';
import { RuAsciiArt } from '../pixel/ascii';
import { RuIcon, ruCheck, ruChevronDown, ruCircle, ruLoaderCircle, ruX } from '../icons';
import { RuAnnouncer } from '../services/announcer';

/**
 * What shows while the model thinks:
 * - `shimmer`: a light sweeps across "Thinking".
 * - `dots`: a small dot-matrix scanner before the label.
 * - `ascii`: a wave of characters before the label.
 */
export type RuThinkingIndicator = 'shimmer' | 'dots' | 'ascii';

/**
 * A collapsible "Thinking" section above an answer. While `running` the label animates; when it
 * stops the label swaps to how long it took ("Thought for 4s", measured unless `seconds` is
 * given). The reasoning text goes inside and opens on demand.
 *
 *   <ru-reasoning [running]="thinking()" indicator="dots">
 *     <ru-streaming-text [text]="thoughts()" [streaming]="thinking()" />
 *   </ru-reasoning>
 */
@Component({
  selector: 'ru-reasoning',
  imports: [RuCollapsible, RuCollapsibleTrigger, RuCollapsibleContent, RuContentSwap, RuTextShimmer, RuDotLoader, RuAsciiArt, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-reasoning', '[attr.data-running]': 'running() ? "" : null' },
  template: `
    <div ruCollapsible [(open)]="open">
      <button type="button" class="ru-reasoning-trigger" ruCollapsibleTrigger>
        @if (running() && indicator() === 'dots') {
          <ru-dot-loader class="ru-reasoning-dots" variant="sweep" [dot]="2" [gap]="1.5" label="Thinking" />
        } @else if (running() && indicator() === 'ascii') {
          <ru-ascii-art class="ru-reasoning-ascii" pattern="wave" [cell]="9" color="var(--fg-3)" label="Thinking" />
        }
        <ru-content-swap [key]="running()" [direction]="running() ? -1 : 1" axis="y" distance="8px">
          @if (running()) {
            <span [ruTextShimmer]="indicator() === 'shimmer' ? 'sweep' : 'breathe'">Thinking</span>
          } @else {
            <span>Thought for {{ shownSeconds() }}s</span>
          }
        </ru-content-swap>
        <ru-icon class="ru-chevron" [icon]="chevron" />
      </button>
      <ru-collapsible-content>
        <div class="ru-reasoning-body"><ng-content /></div>
      </ru-collapsible-content>
    </div>
  `,
  styles: `
    .ru-reasoning { display: block; min-width: 0; }
    .ru-reasoning-trigger {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 28px;
      margin-left: -8px;
      padding: 0 8px;
      border: 0;
      border-radius: var(--r);
      background: transparent;
      color: var(--fg-2);
      font: var(--weight) 13px/20px var(--font);
      cursor: pointer;
      transition: background-color var(--t-hover) var(--ease-out), color var(--t-hover) var(--ease-out);
    }
    .ru-reasoning-trigger:hover { background: var(--hover-fill); color: var(--fg); }
    .ru-reasoning-trigger:focus-visible { outline: var(--focus-width) solid var(--focus); outline-offset: var(--focus-offset); }
    .ru-reasoning-trigger > .ru-chevron { font-size: 14px; color: var(--fg-3); }
    .ru-reasoning-dots { color: var(--fg-2); }
    .ru-reasoning-ascii { width: 54px; height: 14px; min-height: 0; overflow: hidden; }
    .ru-reasoning-body {
      margin: 6px 0 4px 3px;
      padding: 2px 0 2px 14px;
      box-shadow: inset 2px 0 0 var(--row-line);
      color: var(--fg-2);
      font-size: 13px;
    }
    .ru-reasoning-body .ru-stream { color: inherit; font-size: inherit; }
  `,
})
export class RuReasoning {
  readonly running = input(false, { transform: booleanAttribute });
  readonly indicator = input<RuThinkingIndicator>('shimmer');
  /** How long it thought; measured from `running` when not given. */
  readonly seconds = input<number>();
  readonly open = model(false);

  protected readonly chevron = ruChevronDown;
  private readonly measured = signal(0);
  protected readonly shownSeconds = computed(() => this.seconds() ?? this.measured());

  constructor() {
    let start = 0;
    effect(() => {
      const running = this.running();
      untracked(() => {
        if (running) start = performance.now();
        else if (start) this.measured.set(Math.max(1, Math.round((performance.now() - start) / 1000)));
      });
    });
  }
}

export type RuToolStatus = 'running' | 'done' | 'error';

/**
 * How the status shows:
 * - `spinner`: a spinning arc that settles and morphs into a check.
 * - `ring`: a breathing ring that morphs into a check.
 * - `rail`: a raised badge on a rail that joins consecutive calls into a timeline.
 */
export type RuToolCallLook = 'spinner' | 'ring' | 'rail';

const STATUS_ICONS = { done: ruCheck, error: ruX };

/**
 * One tool call in an answer: a status icon, a label and quiet trailing details (`ruToolMeta`).
 * The label shimmers while running; the status icon morphs into a check (or an x) when it ends.
 *
 *   <ru-tool-call [status]="s">Searched the docs <span ruToolMeta>3 results</span></ru-tool-call>
 */
@Component({
  selector: 'ru-tool-call',
  imports: [RuIcon, RuTextShimmer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-tool-call',
    role: 'status',
    '[attr.data-status]': 'status()',
    '[attr.data-look]': 'look()',
  },
  template: `
    <span class="ru-tool-icon" #spin><ru-icon [icon]="icon()" [morph]="look() === 'ring' ? 'stagger' : 'spring'" [badge]="look() === 'rail'" /></span>
    <span class="ru-tool-label" ruTextShimmer [class.ru-tool-still]="status() !== 'running'"><ng-content /></span>
    <span class="ru-tool-meta"><ng-content select="[ruToolMeta]" /></span>
  `,
  styles: `
    .ru-tool-call {
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      min-height: 28px;
      color: var(--fg-2);
      font: var(--weight) 13px/1.3 var(--font);
    }
    .ru-tool-icon {
      display: inline-grid;
      place-items: center;
      flex: none;
      width: 16px;
      height: 16px;
      font-size: 16px;
      color: var(--fg-3);
      transition: color var(--t-hover) var(--ease-out);
    }
    .ru-tool-call[data-status='done'] .ru-tool-icon { color: var(--success-fg); }
    .ru-tool-call[data-status='error'] .ru-tool-icon { color: var(--danger-fg); }
    .ru-tool-call[data-status='running'][data-look='spinner'] .ru-tool-icon { animation: ru-tool-spin calc(900ms * var(--speed)) linear infinite; }
    .ru-tool-call[data-status='running'][data-look='ring'] .ru-tool-icon { animation: ru-tool-breathe calc(1400ms * var(--speed)) var(--ease-io) infinite alternate; }
    .ru-tool-call[data-look='ring'] .ru-tool-icon { font-size: 14px; }
    .ru-tool-call[data-look='ring'][data-status='running'] .ru-tool-icon { --icon-stroke: var(--icon-stroke-mark); }
    .ru-tool-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ru-tool-label.ru-tool-still { background: none; color: var(--fg); -webkit-text-fill-color: currentColor; animation: none; }
    .ru-tool-meta { margin-left: auto; flex: none; color: var(--fg-3); font-size: 12px; font-variant-numeric: tabular-nums; }
    .ru-tool-meta:empty { display: none; }

    /* Rail: a badge on a line that runs through consecutive calls. */
    .ru-tool-call[data-look='rail'] { min-height: 36px; gap: 12px; }
    .ru-tool-call[data-look='rail'] .ru-tool-icon { width: 24px; height: 24px; font-size: 12px; z-index: 1; }
    .ru-tool-call[data-look='rail'] .ru-tool-icon > ru-icon { padding: 0.5em; }
    .ru-tool-call[data-look='rail'] + .ru-tool-call[data-look='rail']::before {
      content: '';
      position: absolute;
      left: 11px;
      bottom: calc(50% + 12px);
      width: 2px;
      height: calc(100% - 24px);
      border-radius: 1px;
      background: var(--row-line);
    }

    @keyframes ru-tool-spin { to { rotate: 1turn; } }
    @keyframes ru-tool-breathe { from { opacity: 0.45; scale: 0.82; } }
  `,
})
export class RuToolCall {
  readonly status = input<RuToolStatus>('running');
  readonly look = input<RuToolCallLook>('spinner');

  private readonly motion = inject(RuMotion);
  private readonly announcer = inject(RuAnnouncer);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly spin = viewChild.required('spin', { read: ElementRef<HTMLElement> });

  protected readonly icon = computed(() => {
    const status = this.status();
    if (status !== 'running') return STATUS_ICONS[status];
    return this.look() === 'ring' ? ruCircle : ruLoaderCircle;
  });

  constructor() {
    // When the spinner stops, it finishes its turn instead of snapping back to upright.
    let was = this.status();
    effect(() => {
      const status = this.status();
      untracked(() => {
        if (was === 'running' && status !== 'running') {
          if (this.look() === 'spinner') this.settle();
          // Only the icon changes, which the status role does not read out.
          const label = this.host.querySelector('.ru-tool-label')?.textContent?.trim() ?? '';
          void this.announcer.polite(`${status === 'error' ? 'Failed' : 'Done'}: ${label}`);
        }
        was = status;
      });
    });
  }

  private settle(): void {
    const el = this.spin().nativeElement;
    const from = parseFloat(getComputedStyle(el).rotate) || 0;
    if (this.motion.instant() || !from) return;
    el.animate([{ rotate: `${from}deg` }, { rotate: '360deg' }], { duration: this.motion.ms(RU_DURATION.morph), easing: RU_EASE.out });
  }
}
