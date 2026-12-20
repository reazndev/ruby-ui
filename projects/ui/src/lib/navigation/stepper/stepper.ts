import { CdkStep, CdkStepHeader, CdkStepper } from '@angular/cdk/stepper';
import { NgTemplateOutlet } from '@angular/common';
import {
  type AfterContentInit,
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  ContentChildren,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  QueryList,
  TemplateRef,
  ViewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { takeUntil } from 'rxjs';

import { RubyButton } from '../../actions/button';
import { loadEffectStyles } from '../../effects/styles';
import { playSwap, snapshotSwap } from '../../effects/swap';
import { injectRubyDefaults } from '../../foundations/config/defaults';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RubyInteractive } from '../../foundations/interactions/interactive';
import { RUBY_EASE } from '../../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { layoutSize } from '../../foundations/shape/box';
import { injectLabelOr, injectRubyLabels } from '../../services/labels';

/** What a `rubyStepLabel` template gets: the step's `label`. */
export interface RubyStepLabelContext {
  readonly $implicit: string;
}

/**
 * Custom content for a step's name in the caption, after "2 of 4 ·". The step's `label` still names
 * its groove for screen readers, so keep setting it.
 */
@Directive({ selector: 'ng-template[rubyStepLabel]' })
export class RubyStepLabelTemplate {
  static ngTemplateContextGuard(
    _dir: RubyStepLabelTemplate,
    _context: unknown,
  ): _context is RubyStepLabelContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyStepLabelContext>>(TemplateRef);
}

/** One step: `<ruby-step label="Details">…content…</ruby-step>`. */
@Component({
  selector: 'ruby-step',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: CdkStep, useExisting: RubyStep }],
  template: `<ng-template><ng-content /></ng-template>`,
})
export class RubyStep extends CdkStep {
  /** The step's `rubyStepLabel` template, drawn in the caption while the step is current. */
  readonly labelTemplate = contentChild(RubyStepLabelTemplate);
}

/**
 * Steps of a multi-step flow on the CDK stepper (selection, linear mode, form validation): one
 * short groove per step that fills with ruby, and a "2 of 4 · Team" caption. Arrow keys, Home and
 * End move between the grooves. The content swaps in the direction of travel.
 *
 * Back and Continue sit below the content, outside the swap, so a button that both steps show
 * stays perfectly still. Only Back comes and goes (it has nothing to do on the first step), and
 * on the last step Continue changes its label to Finish in place and emits `finish`.
 *
 *   <ruby-stepper (finish)="save()">
 *     <ruby-step label="Account">…</ruby-step>
 *     <ruby-step label="Details">…</ruby-step>
 *   </ruby-stepper>
 */
@Component({
  selector: 'ruby-stepper',
  // The CDK subscribes to both QueryLists. Steps are projected, but our headers live in the view.
  queries: {
    _steps: new ContentChildren(RubyStep, { descendants: true }),
    _stepHeader: new ViewChildren(CdkStepHeader),
  },
  imports: [NgTemplateOutlet, CdkStepHeader, RubyButton, RubyInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './stepper.scss',
  providers: [{ provide: CdkStepper, useExisting: RubyStepper }],
  template: `
    <!-- template-disable-next-line interactive-supports-focus -- roving focus on the tabs inside -->
    <div
      class="ruby-steps-head"
      role="tablist"
      aria-orientation="horizontal"
      [attr.aria-label]="label()"
      (keydown)="_onKeydown($event)"
    >
      @for (step of steps; track step; let i = $index) {
        <button
          cdkStepHeader
          class="ruby-step-head"
          rubyInteractive
          [rubyInteractiveDisabled]="!step.isNavigable()"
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
    <p
      class="ruby-steps-caption"
      aria-live="polite"
      aria-atomic="true"
      >{{ labels.stepPosition(selectedIndex + 1, steps.length) }} ·
      @if (current()?.labelTemplate(); as t) {
        <ng-container
          [ngTemplateOutlet]="t.template"
          [ngTemplateOutletContext]="{ $implicit: selected?.label ?? '' }"
        />
      } @else {
        {{ selected?.label }}
      }
    </p>
    <div
      #body
      class="ruby-steps-body"
    >
      @for (step of steps; track step; let i = $index) {
        @if (i === selectedIndex) {
          <div
            class="ruby-step-panel"
            role="tabpanel"
            [id]="_getStepContentId(i)"
            [attr.aria-labelledby]="_getStepLabelId(i)"
          >
            <ng-container [ngTemplateOutlet]="step.content" />
          </div>
        }
      }
    </div>
    @if (controls()) {
      <div class="ruby-steps-foot">
        @if (selectedIndex > 0) {
          <button
            rubyButton
            class="ruby-steps-back"
            animate.enter="ruby-steps-arrive"
            animate.leave="ruby-steps-leave"
            (click)="back($event)"
          >
            {{ backLabel() }}
          </button>
        }
        <button
          rubyButton
          variant="primary"
          class="ruby-steps-next"
          (click)="advance($event)"
        >
          <span class="ruby-steps-labels">
            <span
              [attr.data-on]="onLast() ? null : ''"
              [attr.aria-hidden]="onLast()"
              >{{ nextLabel() }}</span
            >
            <span
              [attr.data-on]="onLast() ? '' : null"
              [attr.aria-hidden]="!onLast()"
              >{{ finishLabel() }}</span
            >
          </span>
        </button>
      </div>
    }
  `,
  host: { class: 'ruby-stepper' },
})
export class RubyStepper extends CdkStepper implements AfterContentInit {
  protected readonly labels = injectRubyLabels();
  /** Names the row of steps for screen readers. */
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'steps');
  /** Shows the Back and Continue buttons under the content. */
  readonly controls = input(injectRubyDefaults('stepper').controls ?? true, {
    transform: booleanAttribute,
  });
  readonly backLabelOverride = input<string>(undefined, { alias: 'backLabel' });
  readonly backLabel = injectLabelOr(this.backLabelOverride, 'stepperBack');
  readonly nextLabelOverride = input<string>(undefined, { alias: 'nextLabel' });
  readonly nextLabel = injectLabelOr(this.nextLabelOverride, 'stepperNext');
  readonly finishLabelOverride = input<string>(undefined, { alias: 'finishLabel' });
  readonly finishLabel = injectLabelOr(this.finishLabelOverride, 'stepperFinish');
  /** Emits when the user presses Finish on the last step. */
  readonly finish = output<void>();
  readonly blocked = output<number>();

  override get selectedIndex(): number {
    return super.selectedIndex;
  }

  override set selectedIndex(index: number) {
    super.selectedIndex = index;
    const current = super.selectedIndex;
    if (current !== index) {
      // The parent can still be checking a two-way binding when CDK refuses this index.
      queueMicrotask(() => {
        if (this.selectedIndex === current) {
          this.selectedIndexChange.emit(current);
        }
      });
    }
  }

  override _steps: QueryList<RubyStep> = undefined!;
  override _stepHeader: QueryList<CdkStepHeader> = undefined!;
  override readonly steps: QueryList<RubyStep> = new QueryList<RubyStep>();

  private readonly motion = inject(RubyMotion);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    super();
    loadEffectStyles();
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(
        this.host.querySelector<HTMLElement>('.ruby-steps-head')!,
        '.ruby-step-head',
      );
      destroy.onDestroy(() => zone.destroy());
    });
  }

  /** The selected step as a `ruby-step`, for its label template. */
  protected current(): RubyStep | undefined {
    return this.steps.get(this.selectedIndex);
  }

  protected onLast(): boolean {
    return this.selectedIndex === this.steps.length - 1;
  }

  private buttonFocus(event: Event) {
    const btn = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    const hadFocus = this.host.ownerDocument.activeElement === btn;
    const focusVisible = btn?.matches(':focus-visible') ?? false;
    return { btn, hadFocus, focusVisible };
  }

  /** Advances or finishes while keeping focus on the button (CdkStepper otherwise moves focus up to the groove). */
  protected advance(event: Event): void {
    const { btn, hadFocus, focusVisible } = this.buttonFocus(event);
    const step = this.selected;
    if (!step) {
      return;
    }
    const before = this.selectedIndex;
    const last = this.onLast();
    if (last) {
      step._markAsInteracted();
    } else {
      this.next();
    }
    if (last && (!this.linear || step.optional || step.completed)) {
      this.finish.emit();
    } else if (this.selectedIndex === before) {
      this.markBlocked(step.stepControl, before);
      return;
    }
    if (hadFocus && btn?.isConnected === true) {
      btn.focus({ preventScroll: true, focusVisible });
    }
  }

  private markBlocked(control: CdkStep['stepControl'] | undefined, before: number): void {
    if (typeof control === 'function') {
      control().markAsTouched();
    } else {
      control?.markAllAsTouched();
    }
    this.blocked.emit(before);
    afterNextRender(
      () => {
        const field = this.host.querySelector<HTMLElement>(
          '.ruby-step-panel :is([aria-invalid="true"], .ng-invalid):not(form, fieldset, [formGroupName])',
        );
        const target =
          field?.matches('input, select, textarea, button, [tabindex]') === true
            ? field
            : field?.querySelector<HTMLElement>('input, select, textarea, button, [tabindex="0"]');
        target?.focus();
      },
      { injector: this.injector },
    );
  }

  /** Steps back, keeping focus on Back (or moving it to Continue when Back leaves on the first step). */
  protected back(event: Event): void {
    const { btn, hadFocus, focusVisible } = this.buttonFocus(event);
    this.previous();
    if (!hadFocus) {
      return;
    }
    const target =
      this.selectedIndex === 0 ? this.host.querySelector<HTMLElement>('.ruby-steps-next') : btn;
    target?.focus({ preventScroll: true, focusVisible });
  }

  override ngAfterContentInit(): void {
    super.ngAfterContentInit();
    // Emitted before the view updates: the old panel is still there to clone.
    this.selectionChange
      .pipe(takeUntil(this._destroyed))
      .subscribe(({ selectedIndex, previouslySelectedIndex }) => {
        const body = this.host.querySelector<HTMLElement>('.ruby-steps-body');
        const old = body?.querySelector<HTMLElement>('.ruby-step-panel:not(.ruby-swap-ghost)');
        if (!body || !old || this.motion.instant()) {
          return;
        }
        const [, height] = layoutSize(body);
        const snap = snapshotSwap(body, old);
        afterNextRender(
          {
            write: () => {
              const next = body.querySelector<HTMLElement>(
                '.ruby-step-panel:not(.ruby-swap-ghost)',
              );
              if (!next) {
                return;
              }
              const duration = this.motion.ms(RUBY_DURATION.move);
              playSwap(body, next, snap, {
                dir: Math.sign(selectedIndex - previouslySelectedIndex),
                axis: 'x',
                distance: '28px',
                duration,
                easing: RUBY_EASE.io,
              });
              const [, to] = layoutSize(body);
              if (Math.abs(to - height) > 0.5) {
                body.animate([{ height: `${height}px` }, { height: `${to}px` }], {
                  duration,
                  easing: RUBY_EASE.io,
                });
              }
            },
          },
          { injector: this.injector },
        );
      });
  }
}

export const RubyStepperImports = [RubyStepper, RubyStep, RubyStepLabelTemplate] as const;
