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
import { RuButton } from '../../actions/button';
import { RuProgress } from '../../display/progress';
import { RuAnimateHeight } from '../../effects/animate-height';
import { RuContentSwap } from '../../effects/content-swap';
import { RuSlidingNumber } from '../../effects/sliding-number';
import { RuShape } from '../../foundations/shape';
import { RuIcon, ruCheck, ruCircle, ruCircleCheck } from '../../icons';

/** One first-use step. */
export interface RuOnboardingStep {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  /** Label of the button that starts the step. */
  readonly action?: string;
  readonly done: boolean;
}

/**
 * - `list`: a raised card with a progress bar and every step; the next step opens to show its
 *   description and action.
 * - `ring`: compact: a progress ring, only the next step, and one dot per step.
 * - `timeline`: steps on a vertical line that fills up to the next step.
 */
export type RuOnboardingLook = 'list' | 'ring' | 'timeline';

/**
 * A first-use checklist with progress. When a step turns done, its check draws in with a spring,
 * the progress moves and the next step opens.
 *
 *   <ru-onboarding-checklist heading="Get started" [steps]="steps()" (start)="run($event)" />
 */
@Component({
  selector: 'ru-onboarding-checklist',
  imports: [RuShape, RuIcon, RuButton, RuProgress, RuSlidingNumber, RuAnimateHeight, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-onboarding', '[attr.data-look]': 'look()' },
  templateUrl: './onboarding.html',
  styleUrl: './onboarding.scss',
})
export class RuOnboardingChecklist {
  readonly heading = input('Get started');
  readonly steps = input.required<readonly RuOnboardingStep[]>();
  readonly look = input<RuOnboardingLook>('list');
  /** The user pressed a step's action. */
  readonly start = output<RuOnboardingStep>();

  protected readonly icons = { todo: ruCircle, done: ruCircleCheck, check: ruCheck };
  protected readonly total = computed(() => this.steps().length);
  protected readonly doneCount = computed(() => this.steps().filter((s) => s.done).length);
  /** The first step not done yet. */
  protected readonly next = computed(() => this.steps().find((s) => !s.done) ?? null);
  /** A step the user opened by hand; otherwise the next step is open. */
  private readonly picked = signal<string | null>(null);
  protected readonly open = computed(() => {
    const picked = this.steps().find((s) => s.id === this.picked() && !s.done);
    return picked?.id ?? this.next()?.id ?? null;
  });
  /** Steps that turned done since the last change; only they play the check animation. */
  protected readonly fresh = signal<ReadonlySet<string>>(new Set());

  constructor() {
    let before = new Set<string>();
    let first = true;
    effect(() => {
      const done = new Set(this.steps().filter((s) => s.done).map((s) => s.id));
      untracked(() => {
        if (!first) this.fresh.set(new Set([...done].filter((id) => !before.has(id))));
        before = done;
        first = false;
      });
    });
  }

  protected toggle(step: RuOnboardingStep): void {
    if (!step.done) this.picked.set(step.id);
  }
}
