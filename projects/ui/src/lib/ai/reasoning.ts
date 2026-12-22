import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import {
  RubyCollapsible,
  RubyCollapsibleContent,
  RubyCollapsibleTrigger,
} from '../display/collapsible';
import { RubyContentSwap } from '../effects/content-swap';
import { RubyTextShimmer } from '../effects/text-shimmer';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RubyMotion } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';
import {
  rubyCheck,
  rubyChevronDown,
  RubyIcon,
  rubyLoader,
  rubyLoaderCircle,
  rubyX,
} from '../icons';
import { RubyAnnouncer } from '../services/announcer';
import { injectRubyLabels } from '../services/labels';

/**
 * A collapsible "Thinking" section above an answer. While `running` the label breathes; when it
 * stops the label swaps to how long it took ("Thought for 4s", measured unless `seconds` is
 * given). The reasoning text goes inside and opens on demand.
 *
 *   <ruby-reasoning [running]="thinking()">
 *     <ruby-streaming-text [text]="thoughts()" [streaming]="thinking()" />
 *   </ruby-reasoning>
 */
@Component({
  selector: 'ruby-reasoning',
  imports: [
    RubyCollapsible,
    RubyCollapsibleTrigger,
    RubyCollapsibleContent,
    RubyContentSwap,
    RubyTextShimmer,
    RubyIcon,
    RubyInteractive,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-reasoning', '[attr.data-running]': 'running() ? "" : null' },
  template: `
    <div
      rubyCollapsible
      [(open)]="open"
    >
      <button
        type="button"
        class="ruby-reasoning-trigger ruby-touch"
        rubyCollapsibleTrigger
        rubyInteractive
      >
        <ruby-content-swap
          [key]="running()"
          [direction]="running() ? -1 : 1"
          axis="y"
          distance="8px"
        >
          @if (running()) {
            <span rubyTextShimmer>{{ labels.thinking }}</span>
          } @else {
            <span>{{ shownSeconds() ? labels.thoughtFor(shownSeconds()) : labels.reasoning }}</span>
          }
        </ruby-content-swap>
        <ruby-icon
          class="ruby-chevron"
          [icon]="chevron"
        />
      </button>
      <ruby-collapsible-content>
        <div class="ruby-reasoning-body"><ng-content /></div>
      </ruby-collapsible-content>
    </div>
  `,
  styles: `
    /* Public knobs (docs/restyling.md): --ruby-reasoning-and-tool-call-height, -radius, -gap,
       -font-size. Each is only read, with today's value as the fallback. */
    .ruby-reasoning {
      display: block;
      min-width: 0;
    }
    .ruby-reasoning-trigger {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: var(--ruby-reasoning-and-tool-call-gap, 8px);
      height: var(--ruby-reasoning-and-tool-call-height, 28px);
      margin-left: -8px;
      padding: 0 8px;
      border: 0;
      border-radius: var(--ruby-reasoning-and-tool-call-radius, var(--r));
      background: transparent;
      color: var(--fg-2);
      font: var(--weight) var(--ruby-reasoning-and-tool-call-font-size, 13px)/20px var(--font);
      cursor: pointer;
      transition:
        background-color var(--t-hover) var(--ease-out),
        color var(--t-hover) var(--ease-out),
        scale var(--t-move) var(--ease-out);
    }
    .ruby-reasoning-trigger:is([data-hover], [data-press]) {
      background: var(--hover-fill);
      color: var(--fg);
    }
    .ruby-reasoning-trigger:focus-visible {
      outline: var(--focus-width) solid var(--focus);
      outline-offset: var(--focus-offset);
    }
    .ruby-reasoning-trigger > .ruby-chevron {
      font-size: 14px;
      color: var(--fg-3);
    }
    /* A softer, slower light keeps the label calm while it thinks. */
    .ruby-reasoning-trigger .ruby-shimmer {
      --ruby-shimmer-peak: var(--fg-2);
      animation-duration: calc(3000ms * var(--speed, 1));
    }
    .ruby-reasoning-body {
      margin: 6px 0 4px 3px;
      padding: 2px 0 2px 14px;
      box-shadow: inset 2px 0 0 var(--row-line);
      color: var(--fg-2);
      font-size: var(--ruby-reasoning-and-tool-call-font-size, 13px);
    }
    .ruby-reasoning-body .ruby-stream {
      color: inherit;
      font-size: inherit;
    }
  `,
})
export class RubyReasoning {
  protected readonly labels = injectRubyLabels();
  readonly running = input(false, { transform: booleanAttribute });
  /** How long it thought; measured from `running` when not given. */
  readonly seconds = input<number>();
  readonly open = model(false);

  protected readonly chevron = rubyChevronDown;
  private readonly measured = signal(0);
  protected readonly shownSeconds = computed(() => this.seconds() ?? this.measured());

  constructor() {
    let start = 0;
    effect(() => {
      const running = this.running();
      untracked(() => {
        if (running) {
          start = performance.now();
        } else if (start !== 0) {
          this.measured.set(Math.max(1, Math.round((performance.now() - start) / 1000)));
        }
      });
    });
  }
}

export type RubyToolStatus = 'running' | 'done' | 'error';

const STATUS_ICONS = { running: rubyLoaderCircle, done: rubyCheck, error: rubyX };
/** One turn of the running spinner, in ms at speed ×1. The stylesheet's spin uses the same value. */
const SPIN_PERIOD = 900;
/** Quadratic ease-out: its starting speed is exactly twice its average, unlike the token curves. */
const SETTLE_EASE = 'cubic-bezier(.333, .667, .667, 1)';

/**
 * One tool call in an answer: a status icon, a label and quiet trailing details (`rubyToolMeta`).
 * The label shimmers while running; the spinning arc finishes its turn and morphs into a check
 * (or an x) when it ends.
 *
 *   <ruby-tool-call [status]="s">Searched the docs <span rubyToolMeta>3 results</span></ruby-tool-call>
 */
@Component({
  selector: 'ruby-tool-call',
  imports: [RubyIcon, RubyTextShimmer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-tool-call',
    role: 'status',
    '[attr.data-status]': 'status()',
  },
  template: `
    <span
      class="ruby-tool-icon"
      #spin
      ><ruby-icon
        [icon]="icon()"
        morph="spring"
    /></span>
    <!-- Two spans: the shimmer and the edge fade are both animations. -->
    <span class="ruby-tool-label ruby-truncate"
      ><span
        rubyTextShimmer
        [class.ruby-tool-still]="status() !== 'running'"
        ><ng-content /></span
    ></span>
    <span class="ruby-tool-meta"><ng-content select="[rubyToolMeta]" /></span>
  `,
  styles: `
    /* Public knobs: see RubyReasoning. */
    .ruby-tool-call {
      position: relative;
      display: flex;
      align-items: center;
      gap: var(--ruby-reasoning-and-tool-call-gap, 10px);
      min-width: 0;
      min-height: var(--ruby-reasoning-and-tool-call-height, 28px);
      color: var(--fg-2);
      font: var(--weight-content) var(--ruby-reasoning-and-tool-call-font-size, 13px)/1.3
        var(--font);
    }
    .ruby-tool-icon {
      display: inline-grid;
      place-items: center;
      flex: none;
      width: 16px;
      height: 16px;
      font-size: 16px;
      color: var(--fg-3);
      transition: color var(--t-hover) var(--ease-out);
    }
    .ruby-tool-call[data-status='done'] .ruby-tool-icon {
      color: var(--success-fg);
    }
    .ruby-tool-call[data-status='error'] .ruby-tool-icon {
      color: var(--danger-fg);
    }
    .ruby-tool-call[data-status='running'] .ruby-tool-icon {
      animation: ruby-tool-spin calc(900ms * var(--speed)) linear infinite;
    }
    .ruby-tool-label {
      min-width: 0;
    }
    .ruby-tool-label .ruby-tool-still {
      background: none;
      color: var(--fg);
      -webkit-text-fill-color: currentColor;
      animation: none;
    }
    .ruby-tool-meta {
      margin-left: auto;
      flex: none;
      color: var(--fg-3);
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }
    .ruby-tool-meta:empty {
      display: none;
    }

    @keyframes ruby-tool-spin {
      to {
        rotate: 1turn;
      }
    }
  `,
})
export class RubyToolCall {
  private readonly labels = injectRubyLabels();
  readonly status = input<RubyToolStatus>('running');

  private readonly motion = inject(RubyMotion);
  private readonly announcer = inject(RubyAnnouncer);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly spin = viewChild.required<unknown, ElementRef<HTMLElement>>('spin', {
    read: ElementRef,
  });

  /** At Instant nothing spins, so a running call shows the spoked loader, which reads as busy standing still. */
  protected readonly icon = computed(() => {
    const status = this.status();
    return status === 'running' && this.motion.instant() ? rubyLoader : STATUS_ICONS[status];
  });

  constructor() {
    // When the spinner stops, it finishes its turn instead of snapping back to upright.
    // Unset until the first run: a call that is already done when it appears has nothing to settle
    // or announce.
    let was: ReturnType<typeof this.status> | undefined;
    effect(() => {
      const status = this.status();
      untracked(() => {
        if (was === 'running' && status !== 'running') {
          this.settle();
          // Only the icon changes, which the status role does not read out.
          const label = this.host.querySelector('.ruby-tool-label')?.textContent.trim() ?? '';
          this.announcer
            .polite(
              status === 'error' ? this.labels.toolFailed(label) : this.labels.toolDone(label),
            )
            .catch((error: unknown) => reportError(error));
        }
        was = status;
      });
    });
  }

  /**
   * Eases out over the rest of the turn, starting at the spin's own speed: the ease-out starts at
   * twice its average speed, so it takes twice as long as the spin would for the same angle.
   */
  private settle(): void {
    const el = this.spin().nativeElement;
    const from = nonZeroOr(parseFloat(getComputedStyle(el).rotate), 0);
    if (this.motion.instant() || from === 0) {
      return;
    }
    const duration = 2 * ((360 - from) / 360) * this.motion.ms(SPIN_PERIOD);
    el.animate([{ rotate: `${from}deg` }, { rotate: '360deg' }], { duration, easing: SETTLE_EASE });
  }
}
