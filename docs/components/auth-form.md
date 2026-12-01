---
name: Auth form
group: Page-level patterns
classes: [RuAuthForm, RuAuthBrand]
selectors: [ru-auth-form, [ruAuthBrand]]
showcase: /pat-auth
summary: Sign in and sign up with an emailed one-time code, on a bare, raised or sunken surface; reach for it on a login page that uses email codes instead of passwords
layer: 0 bare; +1 raised; −2 lowered
related: [otp-input, form-field, button, dot-icon, segmented-control, password-field]
---

# Auth form

Sign in or sign up with an emailed one-time code. It has a sign-in or sign-up switch and an email step (plus a name for sign-up), then a code step. Your code sends and checks the code and moves the step on.

## Use it when / not when

- A sign-in page or dialog for an account that signs in with an emailed code.
- Password sign-in: a [password-field](password-field.md) in your own form.
- A code check outside sign-in, such as confirming a phone number: [otp-input](otp-input.md) alone.
- Account fields on a preferences page: [settings](settings.md).

## Quick start

```ts
import { RuAuthBrand, RuAuthDetails, RuAuthForm, RuAuthStep, RuDotIcon } from '@reazndev/ruby-ui';
// imports: [RuAuthForm, RuAuthBrand, RuDotIcon]

readonly step = signal<RuAuthStep>('details');
readonly busy = signal(false);
readonly error = signal<string | null>(null);
```

```html
<ru-auth-form surface="raised" [(step)]="step" [pending]="busy()" [error]="error()" (requestCode)="send($event)" (verify)="check($event)">
  <ru-dot-icon ruAuthBrand name="heart" [dot]="3" />
</ru-auth-form>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-auth-form` (RuAuthForm) | `[(mode)]: 'sign-in' \| 'sign-up' = 'sign-in'`<br>`[(step)]: 'details' \| 'code' = 'details'`<br>`surface: 'bare' \| 'raised' \| 'lowered' = 'bare'`<br>`pending: boolean = false`<br>`error: string \| null = null`<br>`codeLength: number = 6`<br>`(requestCode): RuAuthDetails`<br>`(verify): { email: string; code: string }` |
| `[ruAuthBrand]` (RuAuthBrand) | – |
<!-- api:end -->

## Options

| Input | Values | Meaning |
|---|---|---|
| `surface` | `bare` (default), `raised`, `lowered` | Bare: on the ground. Raised: on a +1 card. Lowered: in a −2 well |
| `[(mode)]` | `sign-in` (default), `sign-up` | The switch on the details step. Sign-up adds the name field |
| `[(step)]` | `details` (default), `code` | Which step shows. The parent moves it on after the code is checked |
| `pending` | boolean | Spinner on the primary button; disables it |
| `error` | string or null | Text under the code, announced politely |
| `codeLength` | number, default 6 | Digits in the code. Match the length your email sends |
| `(requestCode)` | `{ mode, email, name }` | Send the code. Also fires for "Resend code" |
| `(verify)` | `{ email, code }` | The code is complete and submitted |

## Patterns

```ts
// The parent owns the flow: send the code, then move to the code step
async send(d: RuAuthDetails) {
  this.busy.set(true);
  try {
    await this.yourApi.sendCode(d.email); // your call
    this.step.set('code');
  } finally {
    this.busy.set(false);
  }
}

// A wrong code keeps the code step and says so
async check({ email, code }: { email: string; code: string }) {
  this.busy.set(true);
  const ok = await this.yourApi.verify(email, code); // your call
  this.busy.set(false);
  if (ok) this.goHome(); // your navigation
  else this.error.set('That code is not right. Try again.');
}
```

## Design advice

- Use `bare` for a full sign-in page, `raised` for a card on a page background, and `lowered` only where the page already has a −2 tray.
- Put the brand mark in `ruAuthBrand` above the form. Keep it small; it is not a banner.
- Leave the button labels as the component sets them ("Continue", "Verify").
- Set `codeLength` to the length of the code your email sends.

## Accessibility and motion

- The mode switch is a segmented control labelled "Account". The code is an OTP input labelled "Code".
- Errors appear under the code in a polite live region.
- Focus goes to the email field on the details step and to the first code box on the code step. It does not move on the first render.
- Resend clears the code and returns focus to the first code box.
- Motion: steps slide in the direction of travel (forward to the code, back to the details), and the form's height follows them.

## Gotchas

- The component never changes `step` on its own. Verifying only emits; you decide what happens next.
- `requestCode` also fires for "Resend code". Make sending the code safe to repeat, or rate-limit it yourself.
- `pending` is not set for you. Set it during both calls, or the buttons show no progress.
- `verify` only fires for a complete code. A short code is ignored, so the error must come from your check.
- Continue is disabled until the email looks like an address (and, for sign-up, a name is typed).
