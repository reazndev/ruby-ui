import {
  afterEveryRender,
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { NgpFormControl } from 'ng-primitives/form-field';
import { NgpInput } from 'ng-primitives/input';
import { setupInteractions } from 'ng-primitives/interactions';
import { NgpTextarea } from 'ng-primitives/textarea';

import { controlRequired } from '../choice/form-control';
import { cancelAnimations } from '../foundations/dom';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubySmoothCaret } from '../foundations/motion/smooth-caret';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { RubyScrollFade } from '../layout/scroll-fade';

/**
 * - `well`: a recessed −1 pill.
 * - `floating`: a taller −1 pill whose label sits inside and floats up on focus or when filled.
 */
export type RubyFieldVariant = 'well' | 'floating';

/**
 * The surface of a text field: a shaped pill holding a native control plus optional leading icon
 * and trailing items (buttons, a Kbd hint, a unit). Put a `<textarea rubyTextarea>` inside for a
 * multi-line field with 20px corners. The edge changes color on focus. An invalid, touched
 * control turns it red. Clicking anywhere on the surface focuses the control.
 *
 *   <ruby-field>
 *     <ruby-icon [icon]="rubyMail" />
 *     <input rubyInput type="email" formControlName="email" placeholder="you@company.com" />
 *   </ruby-field>
 *
 * With `variant="floating"`, put the `<label rubyLabel>` inside the field, before the control.
 */
@Component({
  selector: 'ruby-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RubyShape],
  host: {
    class: 'ruby-field',
    '[attr.data-variant]': 'variant()',
    'data-layer': '-1',
    '[attr.data-filled]': 'filled() ? "" : null',
    '(pointerdown)': 'focusControl($event)',
    '(input)': 'sync()',
  },
  template: `<ng-content />`,
  styleUrl: './field.scss',
})
export class RubyField {
  readonly variant = input<RubyFieldVariant>('well');

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly filled = signal(false);

  constructor() {
    setupInteractions({ hover: true });
    // Forms write values without an input event, so read the control after every render.
    afterEveryRender({ read: () => this.variant() === 'floating' && this.sync() });
  }

  protected sync(): void {
    if (this.variant() === 'floating') {
      this.filled.set(Boolean(this.control()?.value));
    }
  }

  protected focusControl(event: PointerEvent): void {
    const control = this.control();
    if (
      !control ||
      control.disabled ||
      requireElement(event.target, Element).closest(
        'input, textarea, select, button, a, [tabindex]',
      )
    ) {
      return;
    }
    event.preventDefault();
    control.focus();
  }

  private control(): HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null {
    return this.host.querySelector('input:not([type="hidden"]), textarea, select');
  }
}

/**
 * A native text input inside `ruby-field`, on ng-primitives input (form control, ids, states). A
 * value longer than the field fades out at the edge where it is cut.
 */
@Directive({
  selector: 'input[rubyInput]',
  hostDirectives: [
    { directive: NgpInput, inputs: ['id', 'disabled'] },
    RubyScrollFade,
    RubySmoothCaret,
  ],
  host: { class: 'ruby-input', '[attr.aria-required]': 'formRequired()' },
})
export class RubyInput {
  protected readonly formRequired = controlRequired();
}

/**
 * A native textarea inside `ruby-field` that grows with its content. `rows` sets the minimum height;
 * a CSS `max-height` caps it, after which it scrolls. The height change animates at the global
 * speed, whether the user or the app changed the text, and the field's outline follows it frame by
 * frame. It fits again when its text width changes, since the same text then wraps to a different
 * number of lines.
 */
@Directive({
  selector: 'textarea[rubyTextarea]',
  hostDirectives: [{ directive: NgpTextarea, inputs: ['id', 'disabled'] }],
  host: {
    class: 'ruby-textarea',
    '[attr.aria-required]': 'formRequired()',
    rows: '1',
    '(input)': 'fit(true)',
  },
})
export class RubyTextarea {
  protected readonly formRequired = controlRequired();
  private readonly el: HTMLTextAreaElement =
    inject<ElementRef<HTMLTextAreaElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private measuredRows = 0;
  private measuredValue = '';
  /** Off until the first layout, so a form that fills in its value right after the render does not animate it. */
  private shown = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.fit(false);
      let width = this.el.clientWidth;
      const refit: RubyMeasure = () => this.fit(false);
      // Fits a frame later: fitting inside the delivery resizes the observed element again, which
      // the browser reports as a ResizeObserver loop.
      const resized: RubyMeasure = () => {
        this.shown = true;
        if (this.el.clientWidth === width) {
          return;
        }
        width = this.el.clientWidth;
        rubySizes.schedule(refit);
      };
      rubySizes.observe(this.el, resized);
      destroyRef.onDestroy(() => {
        rubySizes.unobserve(this.el, resized);
        rubySizes.cancel(refit);
      });
    });
    afterEveryRender({
      read: () => {
        const valueSet = this.el.value !== this.measuredValue;
        if (valueSet || this.el.rows !== this.measuredRows) {
          this.fit(valueSet && this.shown);
        }
      },
    });
  }

  protected fit(animate: boolean): void {
    const el = this.el;
    this.measuredRows = el.rows;
    this.measuredValue = el.value;
    const from = el.offsetHeight;
    // A running height animation overrides the inline height, so the measure below would read
    // the animated box instead of the text.
    cancelAnimations(el);
    // Hold the space around the measure. A page scrolled to its end would otherwise get shorter
    // for a moment, and the browser would scroll it up.
    const frame = el.parentElement;
    const minHeight = frame?.style.minHeight ?? '';
    frame?.style.setProperty('min-height', `${frame.offsetHeight}px`);
    el.style.height = 'auto';
    const borders = el.offsetHeight - el.clientHeight;
    el.style.height = `${el.scrollHeight + borders}px`;
    const to = el.offsetHeight;
    frame?.style.setProperty('min-height', minHeight);
    if (!animate || Math.abs(to - from) < 1 || this.motion.instant()) {
      return;
    }
    el.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: this.motion.ms(RUBY_DURATION.move),
      easing: RUBY_EASE.out,
    });
  }
}

@Directive({
  selector: 'select[rubyNativeSelect]',
  hostDirectives: [{ directive: NgpFormControl, inputs: ['id'] }],
  host: { class: 'ruby-native-select', '[attr.aria-required]': 'formRequired()' },
})
export class RubyNativeSelect {
  protected readonly formRequired = controlRequired();
}

export const RubyFieldImports = [RubyField, RubyInput, RubyTextarea, RubyNativeSelect] as const;
