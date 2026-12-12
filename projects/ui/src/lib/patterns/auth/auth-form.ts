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
  linkedSignal,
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
import { RuShape, type RuLayerLevel } from '../../foundations/shape';
import { RuIcon, ruArrowLeft, ruMail, ruUser } from '../../icons';

export type RuAuthMode = 'sign-in' | 'sign-up';
export type RuAuthStep = 'details' | 'code';

/**
 * - `bare`: on the ground, no surface of its own.
 * - `lowered`: in a sunken (−1) well.
 */
export type RuAuthSurface = 'bare' | 'lowered';

const LAYER: Record<RuAuthSurface, RuLayerLevel | null> = { bare: null, lowered: -1 };

export interface RuAuthDetails {
  readonly mode: RuAuthMode;
  readonly email: string;
  readonly name: string;
}

/** The brand mark or art of `ru-auth-form` (a logo or an image). */
@Directive({ selector: '[ruAuthBrand]', host: { class: 'ru-auth-brand' } })
export class RuAuthBrand {}

/**
 * Sign in and sign up with an emailed one-time code. A segmented control picks sign in or sign up;
 * step one asks for the email (and a name to sign up); step two takes the code. Steps slide in the
 * direction of travel and the form's height follows. The parent sends the code and checks it, then
 * moves `step` on; "Resend code" emits `requestCode` again. `surface="lowered"` puts the form in
 * a sunken well.
 *
 *   <ru-auth-form surface="lowered" [(step)]="step" [pending]="busy()" [error]="error()"
 *                 (requestCode)="send($event)" (verify)="check($event)">
 *     <img ruAuthBrand src="logo.svg" alt="" />
 *   </ru-auth-form>
 */
@Component({
  selector: 'ru-auth-form',
  imports: [RuShape, RuIcon, RuButton, RuField, RuInput, RuFormField, RuLabel, RuOtp, RuSegmented, RuToggle, RuAnimateHeight, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-auth', '[attr.data-surface]': 'surface()' },
  templateUrl: './auth-form.html',
  styleUrl: './auth-form.scss',
})
export class RuAuthForm {
  readonly mode = model<RuAuthMode>('sign-in');
  readonly step = model<RuAuthStep>('details');
  readonly surface = input<RuAuthSurface>('bare');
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
  /** The error, or the last one while it fades out after it clears. */
  protected readonly lastError = linkedSignal<string | null, string>({
    source: this.error,
    computation: (error, prev) => error || prev?.value || '',
  });
  protected readonly layer = computed(() => LAYER[this.surface()]);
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

  /** Asks the parent for a new code with the same details; the old code is cleared. */
  protected resend(): void {
    if (this.pending()) return;
    this.code.set('');
    // The OTP's thumb follows the caret, which a cleared value does not move: put it back at the start.
    afterNextRender(
      () => {
        const input = this.host.querySelector<HTMLInputElement>('.ru-swap-body .ru-otp input');
        input?.focus();
        input?.setSelectionRange(0, 0);
      },
      { injector: this.injector },
    );
    this.requestCode.emit({ mode: this.mode(), email: this.email().trim(), name: this.name().trim() });
  }

  protected submitCode(event?: Event): void {
    event?.preventDefault();
    if (this.code().length < this.codeLength() || this.pending()) return;
    this.verify.emit({ email: this.email().trim(), code: this.code() });
  }
}

export const RU_AUTH_FORM = [RuAuthForm, RuAuthBrand] as const;
