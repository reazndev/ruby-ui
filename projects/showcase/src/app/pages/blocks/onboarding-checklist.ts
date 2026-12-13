import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { RubyInteractive } from '@reazndev/ruby-ui';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyCollapsible, RubyCollapsibleContent, RubyCollapsibleTrigger, RubyProgress } from '@reazndev/ruby-ui/display';
import { RubyContentSwap, RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import { RubyIcon, rubyCircle, rubyCircleCheck } from '@reazndev/ruby-ui/icons';
import { RubySurface } from '@reazndev/ruby-ui/layout';
import { RubyStepTrack, RubyStepTrackStep } from '@reazndev/ruby-ui/navigation';

/** One first-use step. */
export interface ScOnboardingStep {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  /** Label of the button that starts the step. */
  readonly action?: string;
  readonly done: boolean;
}

/**
 * - `ring`: compact: a progress ring, only the next step, and one bar per step.
 * - `list`: a progress bar and every step; the next step opens to show its description and action.
 */
export type ScOnboardingLook = 'ring' | 'list';

/** The user closed every step by hand. */
const NONE = '';

/**
 * A first-use checklist with progress on a −1 card. When a step turns done, its mark pops
 * into place, the progress moves and the next step comes up.
 *
 *   <app-onboarding-checklist heading="Get started" [steps]="steps()" (start)="run($event)" />
 */
@Component({
  selector: 'app-onboarding-checklist',
  imports: [
    RubySurface,
    RubyStepTrack,
    RubyIcon,
    RubyButton,
    RubyProgress,
    RubySlidingNumber,
    RubyContentSwap,
    RubyCollapsible,
    RubyCollapsibleTrigger,
    RubyCollapsibleContent,
    RubyInteractive,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'sc-onboarding', '[attr.data-look]': 'look()' },
  template: `
    <div class="ruby-ob" rubySurface="-1">
      <header class="sc-ob-head">
        <h3 class="sc-ob-heading">{{ heading() }}</h3>
        <span class="sc-ob-count" [attr.aria-label]="doneCount() + ' of ' + total() + ' done'">
          <ruby-sliding-number [value]="doneCount()" /><span>/{{ total() }}</span>
        </span>
      </header>

      @if (look() === 'ring') {
        <div class="sc-ob-ring">
          <ruby-progress variant="ring" [value]="doneCount()" [max]="total()" [size]="72" showValue aria-label="Setup progress" />
          <ruby-content-swap class="sc-ob-next" [key]="next()?.id ?? 'done'" [direction]="1" distance="24px">
            @if (next(); as step) {
              <span class="sc-ob-title">{{ step.title }}</span>
              @if (step.description) {
                <span class="sc-ob-desc">{{ step.description }}</span>
              }
              @if (step.action) {
                <button rubyButton variant="primary" size="sm" (click)="start.emit(step)">{{ step.action }}</button>
              }
            } @else {
              <span class="sc-ob-title">You're all set</span>
            }
          </ruby-content-swap>
        </div>
        <ruby-step-track [steps]="track()" aria-label="Steps" />
      } @else {
        <ruby-progress [value]="doneCount()" [max]="total()" aria-label="Setup progress" />
        <ol class="sc-ob-steps">
          @for (step of steps(); track step.id) {
            <li
              class="sc-ob-step"
              rubyCollapsible
              [open]="open() === step.id"
              [disabled]="step.done"
              (openChange)="openChange(step, $event)"
              [attr.data-done]="step.done ? '' : null"
              [attr.data-fresh]="fresh().has(step.id) ? '' : null"
            >
              <button type="button" class="sc-ob-row" rubyCollapsibleTrigger rubyInteractive>
                <ruby-icon class="sc-ob-check" [icon]="step.done ? icons.done : icons.todo" morph="stagger" />
                <span class="sc-ob-title">{{ step.title }}</span>
              </button>
              <ruby-collapsible-content>
                <div class="sc-ob-detail">
                  @if (step.description) {
                    <p class="sc-ob-desc">{{ step.description }}</p>
                  }
                  @if (step.action) {
                    <button rubyButton variant="primary" size="sm" (click)="start.emit(step)">{{ step.action }}</button>
                  }
                </div>
              </ruby-collapsible-content>
            </li>
          }
        </ol>
      }
    </div>
  `,
  styles: `
    .sc-onboarding {
      display: block;
      width: 100%;
      max-width: 400px;
      color: var(--fg);
      font: 400 14px/1.45 var(--font);
    }

    .ruby-ob {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 18px 18px 14px;
      border-radius: var(--r-card);
    }

    .sc-ob-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
    }
    .sc-ob-heading {
      margin: 0;
      font: 650 15px/1.3 var(--font);
      letter-spacing: -0.01em;
    }
    .sc-ob-count {
      display: inline-flex;
      color: var(--fg-3);
      font: 600 13px var(--font);
      font-variant-numeric: tabular-nums;

      ruby-sliding-number { color: var(--fg); }
    }

    .sc-ob-steps {
      display: flex;
      flex-direction: column;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .sc-ob-row {
      display: flex;
      align-items: center;
      gap: 10px;
      box-sizing: border-box;
      width: calc(100% + 16px);
      min-height: 40px;
      margin-inline: -8px;
      padding: 0 8px;
      border: 0;
      border-radius: 8px;
      background: none;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
      transition: background-color var(--t-hover) var(--ease-out);

      &:is([data-hover], [data-press]):not([data-disabled]) { background-color: var(--hover-fill); }
      &[data-disabled] { cursor: default; }
      &:focus-visible {
        outline: var(--focus-width) solid var(--focus);
        outline-offset: var(--focus-offset);
      }
    }

    .sc-ob-title {
      font-weight: 550;
      transition: color var(--t-move) var(--ease-out);
    }
    .sc-ob-step[data-done] .sc-ob-title { color: var(--fg-3); }
    .sc-ob-desc {
      margin: 0;
      color: var(--fg-2);
      font-size: 13px;
      text-wrap: pretty;
    }

    .sc-ob-detail {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
      padding: 0 0 14px 30px;
    }

    .sc-ob-check {
      flex: none;
      font-size: 20px;
      color: var(--fg-3);
      transition: color var(--t-move) var(--ease-out);
      --icon-stroke: 1.75;

      .sc-ob-step[data-done] & { color: var(--fg); }
      .sc-ob-step[data-fresh] & { animation: sc-ob-pop var(--t-enter) var(--ease-out); }
    }
    @keyframes sc-ob-pop {
      from { transform: scale(0.85); }
    }
    .sc-ob-step + .sc-ob-step {
      border-top: 1px solid var(--row-line);
    }

    .sc-ob-ring {
      display: flex;
      align-items: center;
      gap: 16px;
      min-height: 88px;
    }
    .sc-ob-next.ruby-content-swap {
      flex: 1;
      min-width: 0;

      > .ruby-swap-body,
      > .ruby-swap-ghost {
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
        white-space: normal;
      }
    }
  `,
})
export class ScOnboardingChecklist {
  readonly heading = input('Get started');
  readonly steps = input.required<readonly ScOnboardingStep[]>();
  readonly look = input<ScOnboardingLook>('ring');
  /** The user pressed a step's action. */
  readonly start = output<ScOnboardingStep>();

  protected readonly icons = { todo: rubyCircle, done: rubyCircleCheck };
  protected readonly total = computed(() => this.steps().length);
  protected readonly doneCount = computed(() => this.steps().filter((s) => s.done).length);
  /** The first step not done yet. */
  protected readonly next = computed(() => this.steps().find((s) => !s.done) ?? null);
  /** One groove per step, filled once the step is done. */
  protected readonly track = computed(() =>
    this.steps().map((s): RubyStepTrackStep => ({
      state: s.done ? 'done' : 'next',
      label: s.title + (s.done ? ', done' : ''),
    })),
  );
  /** A step the user opened (or `NONE` after closing one) by hand; otherwise the next step is open. */
  private readonly picked = signal<string | null>(null);
  protected readonly open = computed(() => {
    const picked = this.picked();
    if (picked === NONE) return null;
    return this.steps().find((s) => s.id === picked && !s.done)?.id ?? this.next()?.id ?? null;
  });
  /** Steps that turned done since the last change; only they play the check animation. */
  protected readonly fresh = signal<ReadonlySet<string>>(new Set());

  constructor() {
    let before = new Set<string>();
    let first = true;
    effect(() => {
      const done = new Set(
        this.steps()
          .filter((s) => s.done)
          .map((s) => s.id),
      );
      untracked(() => {
        const fresh = first ? [] : [...done].filter((id) => !before.has(id));
        this.fresh.set(new Set(fresh));
        // A finished step hands over to the next one, even after the user closed them all.
        if (fresh.length) this.picked.set(null);
        before = done;
        first = false;
      });
    });
  }

  protected openChange(step: ScOnboardingStep, open: boolean): void {
    this.picked.set(open ? step.id : NONE);
  }
}
