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
import { RuCollapsible, RuCollapsibleContent, RuCollapsibleTrigger } from '../../display/collapsible';
import { RuProgress } from '../../display/progress';
import { RuContentSwap } from '../../effects/content-swap';
import { RuSlidingNumber } from '../../effects/sliding-number';
import { RuInteractive } from '../../foundations/interactions';
import { RuIcon, ruCircle, ruCircleCheck } from '../../icons';
import { RuSurface } from '../../layout/surface';
import { RuStepTrack, RuStepTrackStep } from '../../navigation/stepper/step-track';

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
 * - `ring`: compact: a progress ring, only the next step, and one bar per step.
 * - `list`: a progress bar and every step; the next step opens to show its description and action.
 */
export type RuOnboardingLook = 'ring' | 'list';

/** The user closed every step by hand. */
const NONE = '';

/**
 * A first-use checklist with progress on a −1 card. When a step turns done, its mark pops
 * into place, the progress moves and the next step comes up.
 *
 *   <ru-onboarding-checklist heading="Get started" [steps]="steps()" (start)="run($event)" />
 */
@Component({
  selector: 'ru-onboarding-checklist',
  imports: [RuSurface, RuStepTrack, RuIcon, RuButton, RuProgress, RuSlidingNumber, RuContentSwap, RuCollapsible, RuCollapsibleTrigger, RuCollapsibleContent, RuInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-onboarding', '[attr.data-look]': 'look()' },
  templateUrl: './onboarding.html',
  styleUrl: './onboarding.scss',
})
export class RuOnboardingChecklist {
  readonly heading = input('Get started');
  readonly steps = input.required<readonly RuOnboardingStep[]>();
  readonly look = input<RuOnboardingLook>('ring');
  /** The user pressed a step's action. */
  readonly start = output<RuOnboardingStep>();

  protected readonly icons = { todo: ruCircle, done: ruCircleCheck };
  protected readonly total = computed(() => this.steps().length);
  protected readonly doneCount = computed(() => this.steps().filter((s) => s.done).length);
  /** The first step not done yet. */
  protected readonly next = computed(() => this.steps().find((s) => !s.done) ?? null);
  /** One groove per step, filled once the step is done. */
  protected readonly track = computed(() =>
    this.steps().map((s): RuStepTrackStep => ({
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
      const done = new Set(this.steps().filter((s) => s.done).map((s) => s.id));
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

  protected openChange(step: RuOnboardingStep, open: boolean): void {
    this.picked.set(open ? step.id : NONE);
  }
}
