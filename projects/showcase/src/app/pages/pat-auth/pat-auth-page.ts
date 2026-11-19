import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RU_AUTH_FORM, RuAuthLook, RuAuthStep, RuDotIcon, RuDotText, RuToaster } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

interface Demo {
  readonly step: ReturnType<typeof signal<RuAuthStep>>;
  readonly busy: ReturnType<typeof signal<boolean>>;
  readonly error: ReturnType<typeof signal<string | null>>;
}

@Component({
  selector: 'sc-pat-auth-page',
  imports: [SC_KIT, RU_AUTH_FORM, RuDotIcon, RuDotText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Auth form" lede="Sign in or sign up with an emailed code. 000000 fails.">
      <sc-versions class="wide">
        @for (v of versions; track v.look; let i = $index) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-auth-form
              [look]="v.look"
              [(step)]="demos[i].step"
              [pending]="demos[i].busy()"
              [error]="demos[i].error()"
              (requestCode)="send(i)"
              (verify)="check(i, $event.code)"
            >
              @if (v.look === 'split') {
                <ru-dot-text ruAuthBrand class="mark" text="RUBY" [dot]="5" align="center" />
              } @else {
                <ru-dot-icon ruAuthBrand name="heart" [dot]="3" />
              }
            </ru-auth-form>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `.mark { --dot-c0: #fff; --dot-well-top: rgb(255 255 255 / 0.14); --dot-well-bot: rgb(255 255 255 / 0.1); --dot-well-ring: transparent; --dot-well-inset: transparent; }`,
})
export class PatAuthPage {
  private readonly toaster = inject(RuToaster);
  protected readonly versions: { name: string; label: string; look: RuAuthLook }[] = [
    { name: 'A', label: 'Card', look: 'card' },
    { name: 'B', label: 'Brand panel', look: 'split' },
    { name: 'C', label: 'Bare', look: 'bare' },
  ];
  protected readonly demos: Demo[] = this.versions.map(() => ({ step: signal<RuAuthStep>('details'), busy: signal(false), error: signal<string | null>(null) }));

  protected send(i: number): void {
    const demo = this.demos[i];
    demo.busy.set(true);
    setTimeout(() => {
      demo.busy.set(false);
      demo.error.set(null);
      demo.step.set('code');
    }, 900);
  }

  protected check(i: number, code: string): void {
    const demo = this.demos[i];
    demo.busy.set(true);
    setTimeout(() => {
      demo.busy.set(false);
      if (code === '000000') return demo.error.set('That code didn’t work.');
      demo.error.set(null);
      demo.step.set('details');
      this.toaster.show({ title: 'Signed in', status: 'success' });
    }, 900);
  }
}
