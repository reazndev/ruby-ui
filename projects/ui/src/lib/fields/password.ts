import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { NgpPassword, NgpPasswordInput, NgpPasswordToggle, injectPasswordState } from 'ng-primitives/password';
import { RuShape } from '../foundations/shape';
import { RuIcon, ruEye, ruEyeOff } from '../icons';

/**
 * Turns a `ru-field` into a password field (ng-primitives password). Visibility resets to hidden
 * when the form submits.
 *
 *   <ru-field ruPassword>
 *     <input ruPasswordInput type="password" formControlName="password" />
 *     <button ruPasswordToggle></button>
 *   </ru-field>
 */
@Directive({
  selector: 'ru-field[ruPassword]',
  hostDirectives: [
    {
      directive: NgpPassword,
      inputs: ['ngpPasswordVisible: visible', 'ngpPasswordDefaultVisible: defaultVisible'],
      outputs: ['ngpPasswordVisibleChange: visibleChange'],
    },
  ],
  host: { class: 'ru-password' },
})
export class RuPassword {}

/** The password input. Keep `type="password"` in the markup so it renders masked from the start. */
@Directive({
  selector: 'input[ruPasswordInput]',
  hostDirectives: [{ directive: NgpPasswordInput, inputs: ['id', 'disabled'] }],
  host: { class: 'ru-input' },
})
export class RuPasswordInput {}

/**
 * The show/hide button. The eye morphs into the crossed eye and back. Labels and announcements
 * come from ng-primitives. With `hold`, the password shows only while the button is held down
 * (keyboard activation still toggles).
 */
@Component({
  selector: 'button[ruPasswordToggle]',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpButton, NgpPasswordToggle, RuShape],
  host: {
    class: 'ru-btn ru-btn-only-icon ru-interactive ru-password-toggle',
    'data-variant': 'ghost',
    'data-size': 'sm',
    'data-round': '',
    '(pointerdown)': 'hold() && peek($event, true)',
    '(pointerup)': 'hold() && peek($event, false)',
    '(pointercancel)': 'hold() && peek($event, false)',
    '(lostpointercapture)': 'hold() && peek($event, false)',
  },
  template: `<span class="ru-btn-body"><ru-icon [icon]="visible() ? eyeOff : eye" /></span>`,
  styleUrl: '../actions/button.scss',
})
export class RuPasswordToggle {
  /** Show the password only while the button is held. */
  readonly hold = input(false, { transform: booleanAttribute });

  private readonly password = injectPasswordState();
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly visible = computed(() => this.password().visible());
  protected readonly eye = ruEye;
  protected readonly eyeOff = ruEyeOff;

  constructor() {
    // In hold mode a pointer click must not toggle again after the release. Capture runs before
    // the ng-primitives click listener on the same element.
    const skip = (event: MouseEvent) => this.hold() && event.detail > 0 && event.stopImmediatePropagation();
    this.host.addEventListener('click', skip, { capture: true });
    inject(DestroyRef).onDestroy(() => this.host.removeEventListener('click', skip, { capture: true }));
  }

  protected peek(event: PointerEvent, show: boolean): void {
    if (show) this.host.setPointerCapture(event.pointerId);
    this.password().setVisible(show);
  }
}

const STRENGTH_WORDS = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const;

/** A rough 0–4 score: length first, then character variety. */
export function passwordScore(value: string): number {
  if (!value) return 0;
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(value)).length;
  const length = value.length >= 14 ? 2 : value.length >= 8 ? 1 : 0;
  return Math.max(1, Math.min(4, length + variety - 1));
}

/**
 * A four-segment strength meter for a password field. Segments fill in from the left, one after
 * another, and take the status colour of the score.
 *
 *   <ru-password-strength [value]="password.value()" />
 */
@Component({
  selector: 'ru-password-strength',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-strength',
    role: 'meter',
    'aria-label': 'Password strength',
    'aria-valuemin': '0',
    'aria-valuemax': '4',
    '[attr.aria-valuenow]': 'score()',
    '[attr.aria-valuetext]': 'word() || null',
    '[attr.data-score]': 'score()',
  },
  template: `
    @for (i of segments; track i) {
      <span class="ru-strength-seg" [class.ru-strength-on]="i < score()" [style.--i]="i"></span>
    }
    <span class="ru-strength-word">{{ word() }}</span>
  `,
  styleUrl: './password.scss',
})
export class RuPasswordStrength {
  readonly value = input<string | null | undefined>('');

  protected readonly segments = [0, 1, 2, 3];
  protected readonly score = computed(() => passwordScore(this.value() ?? ''));
  protected readonly word = computed(() => STRENGTH_WORDS[this.score()]);
}
