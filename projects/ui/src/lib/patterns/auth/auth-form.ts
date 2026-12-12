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
import { RubyButton } from '../../actions/button';
import { RubySegmented } from '../../choice/segmented';
import { RubyToggle } from '../../choice/toggle';
import { RubyAnimateHeight } from '../../effects/animate-height';
import { RubyContentSwap } from '../../effects/content-swap';
import { RubyField, RubyInput } from '../../fields/field';
import { RubyFormField, RubyLabel } from '../../fields/form-field';
import { RubyOtp } from '../../fields/otp';
import { RubyShape, type RubyLayerLevel } from '../../foundations/shape';
import { RubyIcon, rubyArrowLeft, rubyMail, rubyUser } from '../../icons';

export type RubyAuthMode = 'sign-in' | 'sign-up';
export type RubyAuthStep = 'details' | 'code';

/**
 * - `bare`: on the ground, no surface of its own.
 * - `lowered`: in a sunken (−1) well.
 */
export type RubyAuthSurface = 'bare' | 'lowered';

const LAYER: Record<RubyAuthSurface, RubyLayerLevel | null> = { bare: null, lowered: -1 };

export interface RubyAuthDetails {
  readonly mode: RubyAuthMode;
  readonly email: string;
  readonly name: string;
}

/** The brand mark or art of `ruby-auth-form` (a logo or an image). */
@Directive({ selector: '[rubyAuthBrand]', host: { class: 'ruby-auth-brand' } })
export class RubyAuthBrand {}

/**
 * Sign in and sign up with an emailed one-time code. A segmented control picks sign in or sign up;
 * step one asks for the email (and a name to sign up); step two takes the code. Steps slide in the
 * direction of travel and the form's height follows. The parent sends the code and checks it, then
 * moves `step` on; "Resend code" emits `requestCode` again. `surface="lowered"` puts the form in
 * a sunken well.
 *
 *   <ruby-auth-form surface="lowered" [(step)]="step" [pending]="busy()" [error]="error()"
 *                 (requestCode)="send($event)" (verify)="check($event)">
 *     <img rubyAuthBrand src="logo.svg" alt="" />
 *   </ruby-auth-form>
 */
@Component({
  selector: 'ruby-auth-form',
  imports: [RubyShape, RubyIcon, RubyButton, RubyField, RubyInput, RubyFormField, RubyLabel, RubyOtp, RubySegmented, RubyToggle, RubyAnimateHeight, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-auth', '[attr.data-surface]': 'surface()' },
  templateUrl: './auth-form.html',
  styleUrl: './auth-form.scss',
})
export class RubyAuthForm {
  readonly mode = model<RubyAuthMode>('sign-in');
  readonly step = model<RubyAuthStep>('details');
  readonly surface = input<RubyAuthSurface>('bare');
  /** Shows the primary button's spinner while the parent sends or checks. */
  readonly pending = input(false);
  /** A message under the code, e.g. a wrong code. */
  readonly error = input<string | null>(null);
  readonly codeLength = input(6);

  readonly requestCode = output<RubyAuthDetails>();
  readonly verify = output<{ email: string; code: string }>();

  protected readonly icons = { mail: rubyMail, user: rubyUser, back: rubyArrowLeft };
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
        afterNextRender(() => this.host.querySelector<HTMLInputElement>(`.ruby-swap-body ${step === 'code' ? '.ruby-otp input' : 'input[type=email]'}`)?.focus(), {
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
        const input = this.host.querySelector<HTMLInputElement>('.ruby-swap-body .ruby-otp input');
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

export const RubyAuthFormImports = [RubyAuthForm, RubyAuthBrand] as const;
