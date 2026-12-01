import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RU_AUTH_FORM, RuAuthStep, RuAuthSurface, RuDotIcon, RuSegmented, RuToaster, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

interface Demo {
  readonly surface: RuAuthSurface;
  readonly label: string;
  readonly step: ReturnType<typeof signal<RuAuthStep>>;
  readonly busy: ReturnType<typeof signal<boolean>>;
  readonly error: ReturnType<typeof signal<string | null>>;
}

function demo(surface: RuAuthSurface, label: string): Demo {
  return { surface, label, step: signal<RuAuthStep>('details'), busy: signal(false), error: signal<string | null>(null) };
}

@Component({
  selector: 'sc-pat-auth-page',
  imports: [SC_KIT, RU_AUTH_FORM, RuDotIcon, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Auth form" lede="Sign in or sign up with an emailed code. All zeros fails.">
      <sc-section title="Live">
        <ru-segmented [(value)]="codeLength" aria-label="Code length">
          <button [ruToggle]="4">4 digits</button>
          <button [ruToggle]="6">6 digits</button>
        </ru-segmented>
      </sc-section>
      <sc-versions>
        @for (d of demos; track d.surface) {
          <sc-version [name]="d.surface" [label]="d.label">
            <ru-auth-form
              [surface]="d.surface"
              [codeLength]="codeLength()"
              [(step)]="d.step"
              [pending]="d.busy()"
              [error]="d.error()"
              (requestCode)="send(d)"
              (verify)="check(d, $event.code)"
            >
              <ru-dot-icon ruAuthBrand name="heart" [dot]="3" />
            </ru-auth-form>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
})
export class PatAuthPage {
  private readonly toaster = inject(RuToaster);
  protected readonly codeLength = signal(6);
  protected readonly demos = [demo('bare', 'Bare, default'), demo('raised', 'Raised card'), demo('lowered', 'Lowered well')];

  protected send(d: Demo): void {
    const resent = d.step() === 'code';
    d.busy.set(true);
    setTimeout(() => {
      d.busy.set(false);
      d.error.set(null);
      d.step.set('code');
      if (resent) this.toaster.show('We sent a new code');
    }, 900);
  }

  protected check(d: Demo, code: string): void {
    d.busy.set(true);
    setTimeout(() => {
      d.busy.set(false);
      if (/^0+$/.test(code)) return d.error.set('That code didn’t work.');
      d.error.set(null);
      d.step.set('details');
      this.toaster.show({ title: 'Signed in', status: 'success' });
    }, 900);
  }
}
