import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { RuButton } from '../../actions/button';
import { RuSegmented } from '../../choice/segmented';
import { RuToggle } from '../../choice/toggle';
import { RuAnimateHeight } from '../../effects/animate-height';
import { RuContentSwap } from '../../effects/content-swap';
import { RuField, RuInput } from '../../fields/field';
import { RuFormField, RuLabel } from '../../fields/form-field';
import { RuOtp } from '../../fields/otp';
import { RuShape } from '../../foundations/shape';
import { RuIcon, ruArrowLeft, ruMail, ruUser } from '../../icons';

export type RuAuthMode = 'sign-in' | 'sign-up';
export type RuAuthStep = 'details' | 'code';

/**
 * - `card`: a centred raised card; the brand mark sits on top.
 * - `split`: a ruby brand panel beside the form; it becomes a band above the form when narrow.
 * - `bare`: no card; a segmented switch between sign in and sign up, and a single-strip code.
 */
export type RuAuthLook = 'card' | 'split' | 'bare';

export interface RuAuthDetails {
  readonly mode: RuAuthMode;
  readonly email: string;
  readonly name: string;
}

/** The brand mark or art of `ru-auth-form` (a dot-matrix logo, an image). */
@Directive({ selector: '[ruAuthBrand]', host: { class: 'ru-auth-brand' } })
export class RuAuthBrand {}

/**
 * Sign in and sign up with an emailed one-time code. Step one asks for the email (and a name to
 * sign up); step two takes the code. Steps slide in the direction of travel and the form's
 * height follows. The parent sends the code and checks it, then moves `step` on:
 *
 *   <ru-auth-form [(step)]="step" [pending]="busy()" [error]="error()"
 *                 (requestCode)="send($event)" (verify)="check($event)">
 *     <ru-dot-icon ruAuthBrand name="heart" />
 *   </ru-auth-form>
 */
@Component({
  selector: 'ru-auth-form',
  imports: [RuShape, RuIcon, RuButton, RuField, RuInput, RuFormField, RuLabel, RuOtp, RuSegmented, RuToggle, RuAnimateHeight, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-auth', '[attr.data-look]': 'look()' },
  templateUrl: './auth-form.html',
  styleUrl: './auth-form.scss',
})
export class RuAuthForm {
  readonly mode = model<RuAuthMode>('sign-in');
  readonly step = model<RuAuthStep>('details');
  readonly look = input<RuAuthLook>('card');
  /** Shows the primary button's spinner while the parent sends or checks. */
  readonly pending = input(false);
  /** A message under the code, e.g. a wrong code. */
  readonly error = input<string | null>(null);
  readonly codeLength = input(6);

  readonly requestCode = output<RuAuthDetails>();
  readonly verify = output<{ email: string; code: string }>();

  protected readonly icons = { mail: ruMail, user: ruUser, back: ruArrowLeft };
  protected readonly email = signal('');
  protected readonly name = signal('');
  protected readonly code = signal('');
  protected readonly direction = computed(() => (this.step() === 'code' ? 1 : -1));
  protected readonly title = computed(() =>
    this.step() === 'code' ? 'Check your email' : this.mode() === 'sign-in' ? 'Sign in' : 'Create your account',
  );
  protected readonly canContinue = computed(() => /\S+@\S+\.\S+/.test(this.email()) && (this.mode() === 'sign-in' || !!this.name().trim()));

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  constructor() {
    // A new step starts empty and takes the focus (not on first render).
    let first = true;
    effect(() => {
      const step = this.step();
      untracked(() => {
        if (step === 'details') this.code.set('');
        if (first) return void (first = false);
        afterNextRender(() => this.host.querySelector<HTMLInputElement>(`.ru-swap-body ${step === 'code' ? '.ru-otp input' : 'input[type=email]'}`)?.focus(), {
          injector: this.injector,
        });
      });
    });
  }

  protected submitDetails(event: Event): void {
    event.preventDefault();
    if (!this.canContinue() || this.pending()) return;
    this.requestCode.emit({ mode: this.mode(), email: this.email().trim(), name: this.name().trim() });
  }

  protected submitCode(event?: Event): void {
    event?.preventDefault();
    if (this.code().length < this.codeLength() || this.pending()) return;
    this.verify.emit({ email: this.email().trim(), code: this.code() });
  }

  protected switchMode(): void {
    this.mode.update((m) => (m === 'sign-in' ? 'sign-up' : 'sign-in'));
  }
}

export const RU_AUTH_FORM = [RuAuthForm, RuAuthBrand] as const;
