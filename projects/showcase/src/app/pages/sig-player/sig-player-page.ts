import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RuPinchPlayer } from '@ruby/ui';
import { SIG_IMPORTS } from '../sig-shared/sig';

const LENGTH = 214; // seconds

@Component({
  selector: 'sc-sig-player-page',
  imports: [SIG_IMPORTS, RuPinchPlayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Pinch-off player" lede="The bar grows out of the button you pressed.">
      <sc-versions>
        <sc-version name="A" label="Pinch-off">
          <ru-pinch-player id="player-a" variant="pinch" [(playing)]="a" [progress]="progress()" [time]="time()" />
        </sc-version>
        <sc-version name="B" label="Notched">
          <ru-pinch-player id="player-b" variant="notch" [(playing)]="b" [progress]="progress()" [time]="time()" />
        </sc-version>
        <sc-version name="C" label="Grow">
          <ru-pinch-player id="player-c" variant="grow" [(playing)]="c" [progress]="progress()" [time]="time()" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class SigPlayerPage {
  protected readonly a = signal(false);
  protected readonly b = signal(false);
  protected readonly c = signal(false);
  private readonly seconds = signal(84);
  protected readonly progress = computed(() => this.seconds() / LENGTH);
  protected readonly time = computed(() => {
    const s = this.seconds();
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });

  constructor() {
    const timer = setInterval(() => {
      if (this.a() || this.b() || this.c()) this.seconds.update((s) => (s + 1) % LENGTH);
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
