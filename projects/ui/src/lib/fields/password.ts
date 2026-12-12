import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  DoCheck,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { NgpPassword, NgpPasswordInput, NgpPasswordToggle, injectPasswordState } from 'ng-primitives/password';
import { RuContentSwap } from '../effects/content-swap';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RuShape } from '../foundations/shape';
import { RuIcon, ruEye, ruEyeOff } from '../icons';
import { RuDescription } from './form-field';
import { RuScrollFade } from '../layout/scroll-fade';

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
export class RuPassword {
  /** Whether the input holds any text. The toggle has nothing to reveal until it does. */
  readonly filled = signal(false);
}

/** The password input. Keep `type="password"` in the markup so it renders masked from the start. */
@Directive({
  selector: 'input[ruPasswordInput]',
  hostDirectives: [{ directive: NgpPasswordInput, inputs: ['id', 'disabled'] }, RuScrollFade],
  host: { class: 'ru-input', '(input)': 'sync()' },
})
export class RuPasswordInput implements DoCheck {
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly password = inject(RuPassword, { optional: true });

  constructor() {
    // Revealing swaps dots for wider letters: the cut edge moves without a resize or scroll.
    const fade = inject(RuScrollFade, { self: true });
    afterEveryRender(() => fade.refresh());
  }

  // Also on every check, so values written by forms or bindings count, not only typing.
  ngDoCheck(): void {
    this.sync();
  }

  protected sync(): void {
    this.password?.filled.set(this.element.value !== '');
  }
}

/**
 * The show/hide button: the eye morphs into the crossed eye and the word swaps between Show and
 * Hide. It fades out while the input is empty and keeps its space, so the field never shifts.
 * Labels and announcements come from ng-primitives.
 */
@Component({
  selector: 'button[ruPasswordToggle]',
  imports: [RuIcon, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpButton, NgpPasswordToggle, RuShape],
  host: {
    class: 'ru-btn ru-interactive ru-password-toggle',
    'data-variant': 'ghost',
    'data-size': 'sm',
    '[attr.data-empty]': 'filled() ? null : ""',
  },
  template: `
    <span class="ru-btn-body">
      <ru-icon [icon]="visible() ? eyeOff : eye" />
      <!-- Both words stay in the grid, unseen, so it keeps the wider one's width and the eye
           never slides while the word swaps. -->
      <span class="ru-password-word" aria-hidden="true">
        <span>{{ words.show }}</span>
        <span>{{ words.hide }}</span>
        <ru-content-swap [key]="visible()" [direction]="0"
          ><span class="ru-password-label">{{ visible() ? words.hide : words.show }}</span></ru-content-swap
        >
      </span>
    </span>
  `,
  styleUrls: ['../actions/button.scss', './password-toggle.scss'],
})
export class RuPasswordToggle {
  private readonly password = injectPasswordState();
  private readonly field = inject(RuPassword, { optional: true });
  protected readonly visible = computed(() => this.password().visible());
  protected readonly filled = computed(() => this.field?.filled() ?? true);
  protected readonly words = { show: 'Show', hide: 'Hide' } as const;
  protected readonly eye = ruEye;
  protected readonly eyeOff = ruEyeOff;
}

/** The length that fills the last bar. */
const LONG_LENGTH = 16;

const clamp = (fill: number) => Math.min(1, Math.max(0, fill));

/**
 * How full each of the three bars is, from 0 to 1. The first, the only required one, grows with
 * each character up to `minLength`. Once it is full, the other two show the sum of two optional
 * goals as one level that fills them in turn: a digit and a symbol (a quarter of the pair each),
 * and the length from `minLength` to 16 characters (the other half).
 */
export function passwordBars(password: string, minLength: number): [number, number, number] {
  const { length } = password;
  const required = clamp(length / minLength);
  if (required < 1) return [required, 0, 0];
  const kinds = [/\d/, /[^a-zA-Z\d]/].filter((kind) => kind.test(password)).length / 2;
  const extra = kinds + clamp((length - minLength) / (LONG_LENGTH - minLength));
  return [required, clamp(extra), clamp(extra - 1)];
}

/** How the hint rates a password that meets the minimum, by how many optional bars are full. */
const RATINGS = ['fairly', 'pretty', 'very'] as const;

/**
 * A three-bar strength meter for a new password: the first bar counts up to the minimum length,
 * the other two show extra strength. The hint counts down the characters still missing, then rates
 * the password. Inside a `ru-form-field` the hint describes the input and gives way to an error.
 *
 *   <ru-password-strength [value]="password.value()" [minLength]="12" />
 */
@Component({
  selector: 'ru-password-strength',
  imports: [RuDescription, RuSlidingNumber, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-strength', '[attr.data-met]': 'missing() ? null : ""' },
  template: `
    <!-- Visual only: the hint already tells a screen reader where the password stands. -->
    <div class="ru-strength-bars" aria-hidden="true" [style.--ru-strength-level]="level()">
      @for (fill of fills(); track $index) {
        <span class="ru-strength-bar" [style.--i]="$index"></span>
      }
    </div>
    <!-- Spaces sit inside the expressions: Angular drops whitespace next to an element. -->
    <p ruDescription class="ru-strength-hint">
      @if (missing()) {
        {{ 'At least ' }}<ru-sliding-number [value]="missing()" [announce]="false" />{{
          missing() === 1 ? ' more character.' : ' more characters.'
        }}
      } @else {
        {{ 'Seems ' }}<ru-content-swap axis="y" [key]="rating()" [direction]="ratingStep()">{{
          rating()
        }}</ru-content-swap>{{ ' secure.' }}
      }
    </p>
  `,
  styleUrl: './password.scss',
})
export class RuPasswordStrength {
  readonly value = input<string | null | undefined>('');
  /** The shortest password the form accepts. Pass the same value its validator uses. */
  readonly minLength = input(12);

  protected readonly fills = computed(() => passwordBars(this.value() ?? '', this.minLength()));
  protected readonly level = computed(() => this.fills().reduce((sum, fill) => sum + fill, 0));
  /** How many characters the password still lacks to reach the minimum. */
  protected readonly missing = computed(() => Math.max(0, this.minLength() - (this.value() ?? '').length));
  private readonly ratingIndex = computed(() => this.fills().filter((fill, i) => i > 0 && fill === 1).length);
  protected readonly rating = computed(() => RATINGS[this.ratingIndex()]);

  /** The rating rolls up as it improves and down as it drops. */
  protected readonly ratingStep = linkedSignal<number, number>({
    source: this.ratingIndex,
    computation: (next, previous) => Math.sign(next - (previous?.source ?? 0)) || 1,
  });
}
