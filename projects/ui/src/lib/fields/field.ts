import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgpInput } from 'ng-primitives/input';
import { setupInteractions } from 'ng-primitives/interactions';
import { NgpTextarea } from 'ng-primitives/textarea';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuShape } from '../foundations/shape';

/**
 * - `well`: a recessed −1 pill (the sketch).
 * - `floating`: a taller −1 pill whose label sits inside and floats up on focus or when filled.
 * - `inline`: no surface at rest, a hover fill, and a raised +1 surface while editing.
 * - `raised`: a +1 control at rest that sinks into a −1 well while editing (launchers).
 */
export type RuFieldVariant = 'well' | 'floating' | 'inline' | 'raised';

/**
 * The surface of a text field: a shaped pill holding a native control plus optional leading icon
 * and trailing items (buttons, a Kbd hint, a unit). Put a `<textarea ruTextarea>` inside for a
 * multi-line field with 20px corners. The focus ring follows the shape; an invalid, touched
 * control turns it red. Clicking anywhere on the surface focuses the control.
 *
 *   <ru-field>
 *     <ru-icon [icon]="ruMail" />
 *     <input ruInput type="email" formControlName="email" placeholder="you@company.com" />
 *   </ru-field>
 *
 * With `variant="floating"`, put the `<label ruLabel>` inside the field, before the control.
 */
@Component({
  selector: 'ru-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RuShape],
  host: {
    class: 'ru-field',
    '[attr.data-variant]': 'variant()',
    '[attr.data-layer]': 'variant() === "inline" ? null : -1',
    '[attr.data-filled]': 'filled() ? "" : null',
    '(pointerdown)': 'focusControl($event)',
    '(input)': 'sync()',
  },
  template: `<ng-content />`,
  styleUrl: './field.scss',
})
export class RuField {
  readonly variant = input<RuFieldVariant>('well');

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly filled = signal(false);

  constructor() {
    setupInteractions({ hover: true });
    // Forms write values without an input event, so read the control after every render.
    afterEveryRender({ read: () => this.sync() });
  }

  protected sync(): void {
    this.filled.set(!!this.control()?.value);
  }

  protected focusControl(event: PointerEvent): void {
    const control = this.control();
    if (!control || control.disabled || (event.target as Element).closest('input, textarea, button, a, [tabindex]')) return;
    event.preventDefault();
    control.focus();
  }

  private control(): HTMLInputElement | HTMLTextAreaElement | null {
    return this.host.querySelector('input:not([type="hidden"]), textarea');
  }
}

/** A native text input inside `ru-field`, on ng-primitives input (form control, ids, states). */
@Directive({
  selector: 'input[ruInput]',
  hostDirectives: [{ directive: NgpInput, inputs: ['id', 'disabled'] }],
  host: { class: 'ru-input' },
})
export class RuInput {}

/**
 * A native textarea inside `ru-field` that grows with its content. `rows` sets the minimum height;
 * a CSS `max-height` caps it, after which it scrolls. The height change animates at the global
 * speed (the field's outline follows it frame by frame).
 */
@Directive({
  selector: 'textarea[ruTextarea]',
  hostDirectives: [{ directive: NgpTextarea, inputs: ['id', 'disabled'] }],
  host: { class: 'ru-textarea', rows: '1', '(input)': 'fit(true)' },
})
export class RuTextarea {
  private readonly el: HTMLTextAreaElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private measured: string | null = null;

  constructor() {
    afterNextRender(() => this.fit(false));
    afterEveryRender({ read: () => this.el.value !== this.measured && this.fit(false) });
  }

  protected fit(animate: boolean): void {
    const el = this.el;
    this.measured = el.value;
    const from = el.offsetHeight;
    el.style.height = 'auto';
    const borders = el.offsetHeight - el.clientHeight;
    el.style.height = `${el.scrollHeight + borders}px`;
    const to = el.offsetHeight;
    if (!animate || Math.abs(to - from) < 1 || this.motion.instant()) return;
    el.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: this.motion.ms(RU_DURATION.move),
      easing: RU_EASE.out,
    });
  }
}
