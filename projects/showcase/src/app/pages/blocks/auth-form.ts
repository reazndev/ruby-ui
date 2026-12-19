import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { email, form, FormField, readonly, required } from '@angular/forms/signals';
import { type RubyLayerLevel, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyAnimateHeight, RubyContentSwap } from '@reazndev/ruby-ui/effects';
import {
  RubyError,
  RubyField,
  RubyFormField,
  RubyInput,
  RubyLabel,
  RubyOtp,
} from '@reazndev/ruby-ui/fields';
import { rubyArrowLeft, RubyIcon, rubyMail, rubyUser } from '@reazndev/ruby-ui/icons';

export type ScAuthMode = 'sign-in' | 'sign-up';
export type ScAuthStep = 'details' | 'code';

/**
 * - `bare`: on the ground, no surface of its own.
 * - `lowered`: in a sunken (−1) well.
 */
export type ScAuthSurface = 'bare' | 'lowered';

const LAYER: Record<ScAuthSurface, RubyLayerLevel | null> = { bare: null, lowered: -1 };

export interface ScAuthDetails {
  readonly mode: ScAuthMode;
  readonly email: string;
  readonly name: string;
}

@Component({
  selector: 'app-auth-form',
  imports: [
    RubyShape,
    RubyIcon,
    RubyButton,
    RubyField,
    RubyInput,
    RubyFormField,
    RubyError,
    FormField,
    RubyLabel,
    RubyOtp,
    RubySegmented,
    RubyToggle,
    RubyAnimateHeight,
    RubyContentSwap,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'sc-auth', '[attr.data-surface]': 'surface()' },
  template: `
    <div
      class="sc-auth-shell"
      rubyShape
      [attr.data-layer]="layer()"
    >
      <div
        class="sc-auth-main"
        rubyAnimateHeight
      >
        @if (step() === 'details') {
          <ruby-segmented
            class="sc-auth-mode"
            [disabled]="pending()"
            [(value)]="mode"
            aria-label="Account"
          >
            <button rubyToggle="sign-in">Sign in</button>
            <button rubyToggle="sign-up">Sign up</button>
          </ruby-segmented>
        }

        <ruby-content-swap
          class="sc-auth-steps"
          [key]="step()"
          [direction]="direction()"
          distance="40px"
        >
          <h2 class="sc-auth-title">{{ title() }}</h2>
          @if (step() === 'details') {
            <form
              class="app-auth-form"
              novalidate
              (submit)="submitDetails($event)"
            >
              <!-- Its own height tween, so the fields below slide as the name field opens and closes. -->
              <div
                class="sc-auth-name"
                rubyAnimateHeight
              >
                @if (mode() === 'sign-up') {
                  <ruby-form-field>
                    <label rubyLabel>Name</label>
                    <ruby-field>
                      <ruby-icon [icon]="icons.user" />
                      <input
                        rubyInput
                        autocomplete="name"
                        [readOnly]="pending()"
                        [value]="name()"
                        (input)="name.set($any($event.target).value)"
                      />
                    </ruby-field>
                  </ruby-form-field>
                }
              </div>
              <ruby-form-field>
                <label rubyLabel>Email</label>
                <ruby-field>
                  <ruby-icon [icon]="icons.mail" />
                  <input
                    rubyInput
                    type="email"
                    autocomplete="email"
                    spellcheck="false"
                    placeholder="you@company.com"
                    [formField]="emailField"
                  />
                </ruby-field>
                <p rubyError="required">Enter your email.</p>
                <p rubyError="email">Check the email address.</p>
              </ruby-form-field>
              <button
                rubyButton
                variant="primary"
                type="submit"
                [loading]="pending()"
                [disabled]="!canContinue()"
                >Continue</button
              >
            </form>
          } @else {
            <form
              class="app-auth-form"
              (submit)="submitCode($event)"
            >
              <p class="sc-auth-sub"
                >Enter the code we sent to <b>{{ email() }}</b></p
              >
              <ruby-otp
                [busy]="pending()"
                [(value)]="code"
                [length]="codeLength()"
                [invalid]="!!error()"
                (complete)="submitCode()"
                aria-label="Code"
              />
              <div
                class="sc-auth-error"
                aria-live="polite"
                [attr.data-shown]="error() ? '' : null"
                ><p>{{ lastError() }}</p></div
              >
              <button
                rubyButton
                variant="primary"
                type="submit"
                [loading]="pending()"
                [disabled]="code().length < codeLength()"
                >Verify</button
              >
              <div class="sc-auth-alt">
                <button
                  rubyButton
                  variant="ghost"
                  size="sm"
                  type="button"
                  [disabled]="pending()"
                  [icon]="icons.back"
                  (click)="step.set('details')"
                  >Use another email</button
                >
                <button
                  rubyButton
                  variant="ghost"
                  size="sm"
                  type="button"
                  [disabled]="pending()"
                  (click)="resend()"
                  >Resend code</button
                >
              </div>
            </form>
          }
        </ruby-content-swap>
      </div>
    </div>
  `,
  styles: `
    .sc-auth {
      display: block;
      width: 100%;
      max-width: 340px;
      color: var(--fg);
      font: 400 14px/1.45 var(--font);
    }

    .sc-auth-shell {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 22px;
      border-radius: var(--r-card);
    }

    .sc-auth-main {
      display: flex;
      flex-direction: column;
      gap: 16px;
      align-self: stretch;
    }

    .sc-auth-mode {
      align-self: flex-start;
    }

    .sc-auth-steps.ruby-content-swap {
      display: grid;
      justify-items: stretch;

      > .ruby-swap-body,
      > .ruby-swap-ghost {
        flex-direction: column;
        align-items: stretch;
        gap: 16px;
        white-space: normal;
      }
    }

    .sc-auth-title {
      margin: 0;
      font: 650 20px/1.25 var(--font);
      letter-spacing: -0.015em;
    }
    .sc-auth-sub {
      margin: -6px 0 0;
      color: var(--fg-2);
      overflow-wrap: anywhere;

      b {
        color: var(--fg);
        font-weight: 600;
      }
    }

    .app-auth-form {
      --auth-gap: 14px;
      display: flex;
      flex-direction: column;
      gap: var(--auth-gap);
      margin: 0;

      > .ruby-btn {
        width: 100%;
      }
    }

    .sc-auth-name {
      position: relative;
      display: flex;
      flex-direction: column;
      margin-bottom: calc(var(--auth-gap) * -1);

      > ruby-form-field {
        margin-bottom: var(--auth-gap);
      }
    }

    .sc-auth-error {
      min-height: 18px;
      margin-block: -4px;

      p {
        margin: 0;
        color: var(--danger-fg);
        font-size: 13px;
        line-height: 18px;
        opacity: 0;
        transform: translateY(-3px);
        transition:
          opacity var(--t-hover) var(--ease-out),
          transform var(--t-enter) var(--ease-out);
      }
      &[data-shown] p {
        opacity: 1;
        transform: none;
      }
    }

    .sc-auth-alt {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 4px;
      margin-inline: -10px;
    }

    .sc-auth:not([data-surface='bare']) {
      max-width: 388px;

      .sc-auth-shell {
        padding: 24px;
      }
    }
  `,
})
export class ScAuthForm {
  readonly mode = model<ScAuthMode>('sign-in');
  readonly step = model<ScAuthStep>('details');
  readonly surface = input<ScAuthSurface>('bare');
  /** Shows the primary button's spinner while the parent sends or checks. */
  readonly pending = input(false);
  /** A message under the code, e.g. a wrong code. */
  readonly error = input<string | null>(null);
  readonly codeLength = input(6);

  readonly requestCode = output<ScAuthDetails>();
  readonly verify = output<{ email: string; code: string }>();

  protected readonly icons = { mail: rubyMail, user: rubyUser, back: rubyArrowLeft };
  protected readonly email = signal('');
  protected readonly emailField = form(this.email, (path) => {
    required(path);
    email(path);
    readonly(path, () => this.pending());
  });
  protected readonly name = signal('');
  protected readonly code = linkedSignal({
    source: this.codeLength,
    computation: () => '',
  });
  /** The error, or the last one while it fades out after it clears. */
  protected readonly lastError = linkedSignal<string | null, string>({
    source: this.error,
    computation: (error, prev) => (error !== null && error !== '' ? error : (prev?.value ?? '')),
  });
  protected readonly layer = computed(() => LAYER[this.surface()]);
  protected readonly direction = computed(() => (this.step() === 'code' ? 1 : -1));
  protected readonly title = computed(() => {
    if (this.step() === 'code') {
      return 'Check your email';
    }
    return this.mode() === 'sign-in' ? 'Sign in' : 'Create your account';
  });
  /** Continue stays on once both fields hold text; a bad address shows its error on submit. */
  protected readonly canContinue = computed(
    () => this.email().trim() !== '' && (this.mode() === 'sign-in' || this.name().trim() !== ''),
  );

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  constructor() {
    effect(() => {
      if ((this.error() ?? '') !== '') {
        this.resetCode();
      }
    });

    // A new step starts empty and takes the focus (not on first render).
    let first = true;
    effect(() => {
      const step = this.step();
      untracked(() => {
        if (step === 'details') {
          this.code.set('');
        }
        if (first) {
          return void (first = false);
        }
        afterNextRender(
          () =>
            this.host
              .querySelector<HTMLInputElement>(
                `.ruby-swap-body ${step === 'code' ? '.ruby-otp input' : 'input[type=email]'}`,
              )
              ?.focus(),
          {
            injector: this.injector,
          },
        );
      });
    });
  }

  protected submitDetails(event: Event): void {
    event.preventDefault();
    if (!this.canContinue() || this.pending()) {
      return;
    }
    if (this.emailField().invalid()) {
      this.emailField().markAsTouched();
      return;
    }
    this.emitDetails();
  }

  /** Asks the parent for a new code with the same details; the old code is cleared. */
  protected resend(): void {
    if (this.pending()) {
      return;
    }
    this.resetCode();
    this.emitDetails();
  }

  private resetCode(): void {
    this.code.set('');
    afterNextRender(
      () => {
        this.host.querySelector<HTMLInputElement>('.ruby-swap-body .ruby-otp input')?.focus();
      },
      { injector: this.injector },
    );
  }

  private emitDetails(): void {
    this.requestCode.emit({
      mode: this.mode(),
      email: this.email().trim(),
      name: this.name().trim(),
    });
  }

  protected submitCode(event?: Event): void {
    event?.preventDefault();
    if (this.code().length < this.codeLength() || this.pending()) {
      return;
    }
    this.verify.emit({ email: this.email().trim(), code: this.code() });
  }
}
