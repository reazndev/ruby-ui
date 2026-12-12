import { CdkStep, CdkStepHeader, CdkStepper } from '@angular/cdk/stepper';
import { NgTemplateOutlet } from '@angular/common';
import { takeUntil } from 'rxjs';
import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ContentChildren,
  ElementRef,
  Injector,
  QueryList,
  ViewChildren,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  inject,
  input,
  output,
} from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../../foundations/motion/motion';
import { RuButton } from '../../actions/button';
import { RuInteractive } from '../../foundations/interactions/interactive';
import { loadEffectStyles } from '../../effects/styles';
import { playSwap, snapshotSwap } from '../../effects/swap';

/** One step: `<ru-step label="Details">…content…</ru-step>`. */
@Component({
  selector: 'ru-step',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: CdkStep, useExisting: RuStep }],
  template: `<ng-template><ng-content /></ng-template>`,
})
export class RuStep extends CdkStep {}

/**
 * Steps of a multi-step flow on the CDK stepper (selection, linear mode, form validation): one
 * short groove per step that fills with ruby, and a "2 of 4 · Team" caption. Arrow keys, Home and
 * End move between the grooves. The content swaps in the direction of travel.
 *
 * Back and Continue sit below the content, outside the swap, so a button that both steps show
 * stays perfectly still. Only Back comes and goes (it has nothing to do on the first step), and
 * on the last step Continue changes its label to Finish in place and emits `finish`.
 *
 *   <ru-stepper (finish)="save()">
 *     <ru-step label="Account">…</ru-step>
 *     <ru-step label="Details">…</ru-step>
 *   </ru-stepper>
 */
@Component({
  selector: 'ru-stepper',
  imports: [NgTemplateOutlet, CdkStepHeader, RuButton, RuInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './stepper.scss',
  providers: [{ provide: CdkStepper, useExisting: RuStepper }],
  template: `
    <div class="ru-steps-head" role="tablist" aria-orientation="horizontal" [attr.aria-label]="label()" (keydown)="_onKeydown($event)">
      @for (step of steps; track step; let i = $index) {
        <button
          cdkStepHeader
          class="ru-step-head"
          ruInteractive
          [ruInteractiveDisabled]="!step.isNavigable()"
          role="tab"
          [id]="_getStepLabelId(i)"
          [attr.aria-label]="step.label"
          [attr.aria-controls]="_getStepContentId(i)"
          [attr.aria-selected]="selectedIndex === i"
          [attr.aria-disabled]="!step.isNavigable() ? 'true' : null"
          [attr.tabindex]="_getFocusIndex() === i ? 0 : -1"
          [attr.data-state]="i < selectedIndex ? 'done' : i === selectedIndex ? 'current' : 'next'"
          (click)="step.select()"
        ></button>
      }
    </div>
    <p class="ru-steps-caption">{{ selectedIndex + 1 }} of {{ steps.length }} · {{ selected?.label }}</p>
    <div #body class="ru-steps-body">
      @for (step of steps; track step; let i = $index) {
        @if (i === selectedIndex) {
          <div class="ru-step-panel" role="tabpanel" [id]="_getStepContentId(i)" [attr.aria-labelledby]="_getStepLabelId(i)">
            <ng-container [ngTemplateOutlet]="step.content" />
          </div>
        }
      }
    </div>
    @if (controls()) {
      <div class="ru-steps-foot">
        @if (selectedIndex > 0) {
          <button ruButton class="ru-steps-back" animate.enter="ru-steps-arrive" animate.leave="ru-steps-leave" (click)="back($event)">
            {{ backLabel() }}
          </button>
        }
        <button ruButton variant="primary" class="ru-steps-next" (click)="advance($event)">
          <span class="ru-steps-labels">
            <span [attr.data-on]="onLast() ? null : ''" [attr.aria-hidden]="onLast()">{{ nextLabel() }}</span>
            <span [attr.data-on]="onLast() ? '' : null" [attr.aria-hidden]="!onLast()">{{ finishLabel() }}</span>
          </span>
        </button>
      </div>
    }
  `,
  host: { class: 'ru-stepper' },
})
export class RuStepper extends CdkStepper implements AfterContentInit {
  /** Names the row of steps for screen readers. */
  readonly label = input('Steps');
  /** Shows the Back and Continue buttons under the content. */
  readonly controls = input(true, { transform: booleanAttribute });
  readonly backLabel = input('Back');
  readonly nextLabel = input('Continue');
  readonly finishLabel = input('Finish');
  /** Emits when the user presses Finish on the last step. */
  readonly finish = output<void>();

  @ContentChildren(RuStep, { descendants: true }) override _steps: QueryList<RuStep> = undefined!;
  @ViewChildren(CdkStepHeader) override _stepHeader: QueryList<CdkStepHeader> = undefined!;
  override readonly steps: QueryList<RuStep> = new QueryList<RuStep>();

  private readonly motion = inject(RuMotion);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    super();
    loadEffectStyles();
  }

  protected onLast(): boolean {
    return this.selectedIndex === this.steps.length - 1;
  }

  /** Advances or finishes while keeping focus on the button (CdkStepper otherwise moves focus up to the groove). */
  protected advance(event: Event): void {
    const btn = event.currentTarget as HTMLElement | null;
    const hadFocus = this.host.ownerDocument.activeElement === btn;
    const focusVisible = btn?.matches(':focus-visible') ?? false;
    if (this.onLast()) this.finish.emit();
    else this.next();
    if (hadFocus && btn?.isConnected) btn.focus({ preventScroll: true, focusVisible } as FocusOptions);
  }

  /** Steps back, keeping focus on Back (or moving it to Continue when Back leaves on the first step). */
  protected back(event: Event): void {
    const btn = event.currentTarget as HTMLElement | null;
    const hadFocus = this.host.ownerDocument.activeElement === btn;
    const focusVisible = btn?.matches(':focus-visible') ?? false;
    this.previous();
    if (!hadFocus) return;
    const target = this.selectedIndex === 0 ? this.host.querySelector<HTMLElement>('.ru-steps-next') : btn;
    target?.focus({ preventScroll: true, focusVisible } as FocusOptions);
  }

  override ngAfterContentInit(): void {
    super.ngAfterContentInit();
    // Emitted before the view updates: the old panel is still there to clone.
    this.selectionChange.pipe(takeUntil(this._destroyed)).subscribe(({ selectedIndex, previouslySelectedIndex }) => {
      const body = this.host.querySelector<HTMLElement>('.ru-steps-body');
      const old = body?.querySelector<HTMLElement>('.ru-step-panel:not(.ru-swap-ghost)');
      if (!body || !old || this.motion.instant()) return;
      const height = body.offsetHeight;
      const snap = snapshotSwap(body, old);
      snap.ghost.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      snap.ghost.removeAttribute('id');
      afterNextRender(
        {
          write: () => {
            const next = body.querySelector<HTMLElement>('.ru-step-panel:not(.ru-swap-ghost)');
            if (!next) return;
            const duration = this.motion.ms(RU_DURATION.move);
            playSwap(body, next, snap, { dir: Math.sign(selectedIndex - previouslySelectedIndex), axis: 'x', distance: '28px', duration, easing: RU_EASE.io });
            const to = body.offsetHeight;
            if (Math.abs(to - height) > 0.5) body.animate([{ height: `${height}px` }, { height: `${to}px` }], { duration, easing: RU_EASE.io });
          },
        },
        { injector: this.injector },
      );
    });
  }
}

export const RU_STEPPER = [RuStepper, RuStep] as const;
