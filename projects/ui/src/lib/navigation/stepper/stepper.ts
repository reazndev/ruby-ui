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
  inject,
  input,
} from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../../foundations/motion/motion';
import { RuShape } from '../../foundations/shape/shape';
import { RuIcon } from '../../icons/icon';
import { ruCheck } from '../../icons/icons';
import { loadEffectStyles } from '../../effects/styles';
import { playSwap, snapshotSwap } from '../../effects/swap';

/**
 * - `line`: numbered dots joined by grooves that fill with ruby as you advance.
 * - `track`: one −2 track; a ruby fill springs from the start to the current step.
 * - `bars`: one short groove per step and a "2 of 4" caption, compact enough for a phone.
 */
export type RuStepperVariant = 'line' | 'track' | 'bars';

/** One step: `<ru-step label="Details">…content…</ru-step>`. */
@Component({
  selector: 'ru-step',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: CdkStep, useExisting: RuStep }],
  template: `<ng-template><ng-content /></ng-template>`,
})
export class RuStep extends CdkStep {}

/**
 * Steps of a multi-step flow on the CDK stepper (selection, linear mode, form validation).
 * Arrow keys, Home and End move between step headers. The connector fills with the spring, and
 * the content swaps in the direction of travel.
 *
 *   <ru-stepper #s variant="line">
 *     <ru-step label="Account">…</ru-step>
 *     <ru-step label="Details">… <button (click)="s.next()">Next</button></ru-step>
 *   </ru-stepper>
 */
@Component({
  selector: 'ru-stepper',
  imports: [NgTemplateOutlet, CdkStepHeader, RuShape, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './stepper.scss',
  providers: [{ provide: CdkStepper, useExisting: RuStepper }],
  template: `
    <div class="ru-steps-head" role="tablist" aria-orientation="horizontal" [attr.aria-label]="label()" ruShape (keydown)="_onKeydown($event)">
      @if (variant() === 'track') {
        <span class="ru-steps-fill" ruShape [style.--p]="(selectedIndex + 1) / steps.length"></span>
      }
      @for (step of steps; track step; let i = $index) {
        @if (i > 0 && variant() === 'line') {
          <span class="ru-step-line" [attr.data-on]="i <= selectedIndex ? '' : null" aria-hidden="true"><i></i></span>
        }
        <button
          cdkStepHeader
          class="ru-step-head"
          role="tab"
          [id]="_getStepLabelId(i)"
          [attr.aria-label]="step.label"
          [attr.aria-controls]="_getStepContentId(i)"
          [attr.aria-selected]="selectedIndex === i"
          [attr.aria-disabled]="!step.isNavigable() ? 'true' : null"
          [attr.tabindex]="_getFocusIndex() === i ? 0 : -1"
          [attr.data-state]="i < selectedIndex ? 'done' : i === selectedIndex ? 'current' : 'next'"
          (click)="step.select()"
        >
          <span class="ru-step-dot" ruShape>
            @if (i < selectedIndex) {
              <ru-icon [icon]="check" />
            } @else {
              {{ i + 1 }}
            }
          </span>
          <span class="ru-step-label">{{ step.label }}</span>
        </button>
      }
    </div>
    @if (variant() === 'bars') {
      <p class="ru-steps-caption">{{ selectedIndex + 1 }} of {{ steps.length }} · {{ selected?.label }}</p>
    }
    <div #body class="ru-steps-body">
      @for (step of steps; track step; let i = $index) {
        @if (i === selectedIndex) {
          <div class="ru-step-panel" role="tabpanel" [id]="_getStepContentId(i)" [attr.aria-labelledby]="_getStepLabelId(i)">
            <ng-container [ngTemplateOutlet]="step.content" />
          </div>
        }
      }
    </div>
  `,
  host: { class: 'ru-stepper', '[attr.data-variant]': 'variant()' },
})
export class RuStepper extends CdkStepper implements AfterContentInit {
  readonly variant = input<RuStepperVariant>('line');
  /** Names the row of steps for screen readers. */
  readonly label = input('Steps');

  @ContentChildren(RuStep, { descendants: true }) override _steps: QueryList<RuStep> = undefined!;
  @ViewChildren(CdkStepHeader) override _stepHeader: QueryList<CdkStepHeader> = undefined!;
  override readonly steps: QueryList<RuStep> = new QueryList<RuStep>();

  protected readonly check = ruCheck;
  private readonly motion = inject(RuMotion);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    super();
    loadEffectStyles();
  }

  override ngAfterContentInit(): void {
    super.ngAfterContentInit();
    // Emitted before the view updates: the old panel is still there to clone.
    this.selectionChange.pipe(takeUntil(this._destroyed)).subscribe(({ selectedIndex, previouslySelectedIndex }) => {
      const body = this.host.querySelector<HTMLElement>('.ru-steps-body');
      const old = body?.querySelector<HTMLElement>('.ru-step-panel');
      if (!body || !old || this.motion.instant()) return;
      const height = body.offsetHeight;
      const snap = snapshotSwap(body, old);
      snap.ghost.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      snap.ghost.removeAttribute('id');
      afterNextRender(
        {
          write: () => {
            const next = body.querySelector<HTMLElement>('.ru-step-panel');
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
