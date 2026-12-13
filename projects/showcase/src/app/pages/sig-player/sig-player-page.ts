import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RuSlideOutPlayer, RuSlideOutPlayerPaint } from '@reazndev/ruby-ui';
import { SIG_IMPORTS, SIG_STYLES } from '../sig-shared/sig';

const LENGTH = 214; // seconds

@Component({
  selector: 'sc-sig-player-page',
  imports: [SIG_IMPORTS, RuSlideOutPlayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Slide-out player" lede="The bar slides out from under the button you pressed.">
      <sc-section title="Player">
        <div class="sig-tweak">
          <div class="sig-stage">
            <ru-slide-out-player id="player-a" [buttonPaint]="paint()" [(playing)]="playing" [progress]="progress()" [time]="time()" [style.--bar.px]="bar()" />
          </div>
          <div class="sig-controls">
            <ru-segmented [value]="paint()" (valueChange)="paint.set($event ?? 'primary')" aria-label="Button paint">
              <button ruToggle="primary">Call to action</button>
              <button ruToggle="control">Neutral</button>
            </ru-segmented>
            <ru-segmented [value]="bar()" (valueChange)="bar.set($event ?? 220)" aria-label="Bar length">
              <button [ruToggle]="160">Short</button>
              <button [ruToggle]="220">Default</button>
              <button [ruToggle]="300">Long</button>
            </ru-segmented>
          </div>
        </div>
      </sc-section>
      <sc-section title="Both paints">
        <ru-slide-out-player id="player-cta" [(playing)]="b" [progress]="progress()" [time]="time()" />
        <ru-slide-out-player id="player-b" buttonPaint="control" [(playing)]="c" [progress]="progress()" [time]="time()" />
      </sc-section>
    </sc-page>
  `,
  styles: [SIG_STYLES],
})
export class SigPlayerPage {
  protected readonly paint = signal<RuSlideOutPlayerPaint>('primary');
  protected readonly bar = signal(220);
  protected readonly playing = signal(false);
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
      if (this.playing() || this.b() || this.c()) this.seconds.update((s) => (s + 1) % LENGTH);
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
