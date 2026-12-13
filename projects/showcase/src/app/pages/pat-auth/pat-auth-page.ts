import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyToaster } from '@reazndev/ruby-ui/feedback';
import { ScAuthForm, ScAuthStep, ScAuthSurface } from '../blocks/auth-form';
import { SC_KIT } from '../../kit/kit';

interface Demo {
  readonly surface: ScAuthSurface;
  readonly label: string;
  readonly step: ReturnType<typeof signal<ScAuthStep>>;
  readonly busy: ReturnType<typeof signal<boolean>>;
  readonly error: ReturnType<typeof signal<string | null>>;
}

function demo(surface: ScAuthSurface, label: string): Demo {
  return { surface, label, step: signal<ScAuthStep>('details'), busy: signal(false), error: signal<string | null>(null) };
}

@Component({
  selector: 'sc-pat-auth-page',
  imports: [SC_KIT, ScAuthForm, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Sign in or sign up" lede="Try an email code. Use all zeros to see an error.">
      <sc-section>
        <div class="controls">
          <ruby-segmented [disabled]="pending()" [(value)]="codeLength" aria-label="Code length">
            <button [rubyToggle]="4">4 digits</button>
            <button [rubyToggle]="6">6 digits</button>
          </ruby-segmented>
        </div>
        <sc-versions>
          @for (d of demos; track d.surface) {
            <sc-version [name]="d.surface" [label]="d.label">
              <app-auth-form
                [surface]="d.surface"
                [codeLength]="codeLength()"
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
    </sc-page>
  `,
})
export class PatAuthPage {
  private readonly toaster = inject(RubyToaster);
  protected readonly codeLength = signal(6);
  protected readonly demos = [demo('bare', 'Bare, default'), demo('lowered', 'Lowered well')];

  protected readonly pending = computed(() => this.demos.some((demo) => demo.busy()));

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
    d.error.set(null);
    d.busy.set(true);
    setTimeout(() => {
      d.busy.set(false);
      if (/^0+$/.test(code)) return d.error.set('That code didn’t work.');
      d.step.set('details');
      this.toaster.show({ title: 'Signed in', status: 'success' });
    }, 900);
  }
}
