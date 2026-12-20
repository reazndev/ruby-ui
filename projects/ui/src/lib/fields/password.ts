import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  type DoCheck,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import {
  injectPasswordState,
  NgpPassword,
  NgpPasswordInput,
  NgpPasswordToggle,
} from 'ng-primitives/password';

import { RubyField } from './field';
import { controlRequired } from '../choice/form-control';
import { RubyContentSwap } from '../effects/content-swap';
import { RubySlidingNumber } from '../effects/sliding-number';
import { RubySmoothCaret } from '../foundations/motion/smooth-caret';
import { RubyShape } from '../foundations/shape/shape';
import { rubyEye, rubyEyeOff } from '../icons';
import { RubyDescription } from './form-field';
import { RubyButtonBody, RubyButtonFace } from '../actions/button-surface';
import { nonZeroOr } from '../foundations/numeric';
import { RubyScrollFade } from '../layout/scroll-fade';
import { injectRubyLabels } from '../services/labels';

/**
 * Turns a `ruby-field` into a password field (ng-primitives password). Visibility resets to hidden
 * when the form submits.
 *
 *   <ruby-field rubyPassword>
 *     <input rubyPasswordInput type="password" formControlName="password" />
 *     <button rubyPasswordToggle></button>
 *   </ruby-field>
 */
@Directive({
  selector: 'ruby-field[rubyPassword]',
  hostDirectives: [
    {
      directive: NgpPassword,
      inputs: ['ngpPasswordVisible: visible', 'ngpPasswordDefaultVisible: defaultVisible'],
      outputs: ['ngpPasswordVisibleChange: visibleChange'],
    },
  ],
  host: { class: 'ruby-password' },
})
export class RubyPassword {
  /** Whether the input holds any text. The toggle has nothing to reveal until it does. */
  readonly filled = signal(false);
}

/** The password input. Keep `type="password"` in the markup so it renders masked from the start. */
@Directive({
  selector: 'input[rubyPasswordInput]',
  hostDirectives: [
    { directive: NgpPasswordInput, inputs: ['id', 'disabled'] },
    RubyScrollFade,
    RubySmoothCaret,
  ],
  host: { class: 'ruby-input', '[attr.aria-required]': 'formRequired()', '(input)': 'sync()' },
})
export class RubyPasswordInput implements DoCheck {
  protected readonly formRequired = controlRequired();
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly password = inject(RubyPassword, { optional: true });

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
  selector: 'button[rubyPasswordToggle]',
  imports: [RubyButtonBody, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpButton, NgpPasswordToggle, RubyShape],
  host: {
    class: 'ruby-password-toggle',
    '[attr.data-empty]': 'filled() ? null : ""',
  },
  template: `
    <span
      rubyButtonBody
      [icon]="visible() ? eyeOff : eye"
    >
      <!-- Both words stay in the grid, unseen, so it keeps the wider one's width and the eye
           never slides while the word swaps. -->
      <span
        class="ruby-password-word"
        aria-hidden="true"
      >
        <span>{{ words().show }}</span>
        <span>{{ words().hide }}</span>
        <ruby-content-swap
          [key]="visible()"
          [direction]="0"
          ><span class="ruby-password-label">{{
            visible() ? words().hide : words().show
          }}</span></ruby-content-swap
        >
      </span>
    </span>
  `,
  styleUrl: './password-toggle.scss',
})
export class RubyPasswordToggle extends RubyButtonFace {
  private readonly password = injectPasswordState();
  private readonly field = inject(RubyPassword, { optional: true });
  protected readonly visible = computed(() => this.password().visible());
  protected readonly filled = computed(() => this.field?.filled() ?? true);
  private readonly labels = injectRubyLabels();
  protected readonly words = computed(() => ({
    show: this.labels.passwordShow,
    hide: this.labels.passwordHide,
  }));
  protected readonly eye = rubyEye;
  protected readonly eyeOff = rubyEyeOff;
  protected readonly size = () => 'sm' as const;
  protected readonly faceVariant = () => 'ghost' as const;
}

/**
 * Scores a password as the fill of the strength meter's three bars, each from 0 to 1: the first
 * is the required minimum, the other two are extra strength. `passwordBars` is the default.
 */
export type RubyPasswordScorer = (
  password: string,
  minLength: number,
) => readonly [number, number, number];

/** Keep the default goal of 16 characters even when the minimum is shorter. */
const LONG_LENGTH = 16;

const clamp = (fill: number) => Math.min(1, Math.max(0, fill));

/**
 * How full each of the three bars is, from 0 to 1. The first, the only required one, grows with
 * each character up to `minLength`. Once it is full, the other two show the sum of two optional
 * goals as one level that fills them in turn: a digit and a symbol (a quarter of the pair each),
 * and the length from `minLength` to at least four characters above it (the other half).
 */
export function passwordBars(password: string, minLength: number): [number, number, number] {
  const { length } = password;
  const required = minLength > 0 ? clamp(length / minLength) : 1;
  if (required < 1) {
    return [required, 0, 0];
  }
  const kinds = [/\d/, /[^a-zA-Z\d]/].filter((kind) => kind.test(password)).length / 2;
  const extra = kinds + clamp((length - minLength) / Math.max(4, LONG_LENGTH - minLength));
  return [required, clamp(extra), clamp(extra - 1)];
}

/**
 * A three-bar strength meter for a new password: the first bar counts up to the minimum length,
 * the other two show extra strength. The hint counts down the characters still missing, then rates
 * the password. Inside a `ruby-form-field` the hint describes the input and gives way to an error.
 * Pass `scorer` to rate with your own rules, such as a dictionary check; the rating reads the bars
 * it returns, and the countdown still counts to `minLength`.
 *
 *   <ruby-password-strength [value]="password.value()" [minLength]="12" />
 */
@Component({
  selector: 'ruby-password-strength',
  imports: [RubyDescription, RubySlidingNumber, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-strength', '[attr.data-met]': 'missing() ? null : ""' },
  template: `
    <!-- Visual only: the hint already tells a screen reader where the password stands. -->
    <div
      class="ruby-strength-bars"
      aria-hidden="true"
      [style.--ruby-strength-level]="level()"
    >
      @for (fill of fills(); track $index) {
        <span
          class="ruby-strength-bar"
          [style.--i]="$index"
        ></span>
      }
    </div>
    <!-- Spaces sit inside the expressions: Angular drops whitespace next to an element. -->
    <p
      rubyDescription
      class="ruby-strength-hint"
    >
      @if (missing()) {
        {{ labels.passwordAtLeast
        }}<ruby-sliding-number
          [value]="missing()"
          [announce]="false"
        />{{ missing() === 1 ? labels.passwordMoreCharacter : labels.passwordMoreCharacters }}
      } @else {
        {{ labels.passwordSeems
        }}<ruby-content-swap
          axis="y"
          [key]="rating()"
          [direction]="ratingStep()"
          >{{ rating() }}</ruby-content-swap
        >{{ labels.passwordSecure }}
      }
    </p>
  `,
  styleUrl: './password.scss',
})
export class RubyPasswordStrength {
  protected readonly labels = injectRubyLabels();
  readonly value = input<string | null | undefined>('');
  /** The shortest password the form accepts. Pass the same value its validator uses. */
  readonly minLength = input(12);
  /** Rates the password as three bar fills. Defaults to `passwordBars`: length, digits, symbols. */
  readonly scorer = input<RubyPasswordScorer>(passwordBars);

  protected readonly fills = computed(() =>
    this.scorer()(this.value() ?? '', this.minLength()).map(clamp),
  );
  protected readonly level = computed(() => this.fills().reduce((sum, fill) => sum + fill, 0));
  /** How many characters the password still lacks to reach the minimum. */
  protected readonly missing = computed(() =>
    Math.max(0, this.minLength() - (this.value() ?? '').length),
  );
  private readonly ratingIndex = computed(
    () => this.fills().filter((fill, i) => i > 0 && fill === 1).length,
  );
  /** How the hint rates a password that meets the minimum, by how many optional bars are full. */
  private readonly ratings = [
    this.labels.passwordFairly,
    this.labels.passwordPretty,
    this.labels.passwordVery,
  ];
  protected readonly rating = computed(() => this.ratings[this.ratingIndex()]);

  /** The rating rolls up as it improves and down as it drops. */
  protected readonly ratingStep = linkedSignal<number, number>({
    source: this.ratingIndex,
    computation: (next, previous) => nonZeroOr(Math.sign(next - (previous?.source ?? 0)), 1),
  });
}

export const RubyPasswordImports = [
  RubyPassword,
  RubyField,
  RubyPasswordInput,
  RubyPasswordToggle,
  RubyPasswordStrength,
] as const;
