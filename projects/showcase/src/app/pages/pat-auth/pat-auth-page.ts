import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RubyToaster } from '@reazndev/ruby-ui/feedback';
import { SC_KIT } from '@showcase/kit/kit';
import { ScAuthForm, type ScAuthStep, type ScAuthSurface } from '@showcase/pages/blocks/auth-form';

interface Demo {
  readonly surface: ScAuthSurface;
  readonly label: string;
  readonly step: ReturnType<typeof signal<ScAuthStep>>;
  readonly busy: ReturnType<typeof signal<boolean>>;
  readonly error: ReturnType<typeof signal<string | null>>;
}

function demo(surface: ScAuthSurface, label: string): Demo {
  return {
    surface,
    label,
    step: signal<ScAuthStep>('details'),
    busy: signal(false),
    error: signal<string | null>(null),
  };
}

@Component({
  selector: 'sc-pat-auth-page',
  imports: [SC_KIT, ScAuthForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Sign in or sign up"
      lede="Try an email code. Use all zeros to see an error."
    >
      <sc-section title="Six-digit code">
        <sc-versions>
          @for (d of demos; track d.surface) {
            <sc-version
              [name]="d.surface"
              [label]="d.label"
            >
              <app-auth-form
                [surface]="d.surface"
                [codeLength]="6"
                [(step)]="d.step"
                [pending]="d.busy()"
                [error]="d.error()"
                (requestCode)="send(d)"
                (verify)="check(d, $event.code)"
              />
            </sc-version>
          }
        </sc-versions>
      </sc-section>

      <sc-section title="Four-digit code">
        <ng-container *rubyLazy>
          <sc-versions>
            @for (d of shortDemos; track d.surface) {
              <sc-version
                [name]="d.surface"
                [label]="d.label"
              >
                <app-auth-form
                  [surface]="d.surface"
                  [codeLength]="4"
                  [(step)]="d.step"
                  [pending]="d.busy()"
                  [error]="d.error()"
                  (requestCode)="send(d)"
                  (verify)="check(d, $event.code)"
                />
              </sc-version>
            }
          </sc-versions>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
})
export class PatAuthPage {
  private readonly toaster = inject(RubyToaster);
  protected readonly demos = [demo('bare', 'Bare, default'), demo('lowered', 'Lowered well')];
  protected readonly shortDemos = [demo('bare', 'Bare, default'), demo('lowered', 'Lowered well')];

  protected send(d: Demo): void {
    const resent = d.step() === 'code';
    d.busy.set(true);
    setTimeout(() => {
      d.busy.set(false);
      d.error.set(null);
      d.step.set('code');
      if (resent) {
        this.toaster.show('We sent a new code');
      }
    }, 900);
  }

  protected check(d: Demo, code: string): void {
    d.error.set(null);
    d.busy.set(true);
    setTimeout(() => {
      d.busy.set(false);
      if (/^0+$/.test(code)) {
        d.error.set('That code didn’t work.');
        return;
      }
      d.step.set('details');
      this.toaster.show({ title: 'Signed in', status: 'success' });
    }, 900);
  }
}
