import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RubySlideOutPlayer, RubySlideOutPlayerPaint } from '@reazndev/ruby-ui/signature';
import { SIG_IMPORTS, SIG_STYLES } from '../sig-shared/sig';

const LENGTH = 214; // seconds

@Component({
  selector: 'sc-sig-player-page',
  imports: [SIG_IMPORTS, RubySlideOutPlayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Slide-out player" lede="The bar slides out from under the button you pressed.">
      <sc-section title="Player">
        <div class="sig-controls">
          <ruby-segmented [value]="paint()" (valueChange)="paint.set($event ?? 'primary')" aria-label="Button paint">
            <button rubyToggle="primary">Call to action</button>
            <button rubyToggle="control">Neutral</button>
          </ruby-segmented>
          <ruby-segmented [value]="bar()" (valueChange)="bar.set($event ?? 220)" aria-label="Bar length">
            <button [rubyToggle]="160">Short</button>
            <button [rubyToggle]="220">Default</button>
            <button [rubyToggle]="300">Long</button>
          </ruby-segmented>
        </div>
        <div class="sig-tweak">
          <div class="sig-stage">
            <ruby-slide-out-player id="player-a" [buttonPaint]="paint()" [(playing)]="playing" [progress]="progress()" [time]="time()" [style.--bar.px]="bar()" />
          </div>
        </div>
      </sc-section>
      <sc-section title="Both paints">
        <ruby-slide-out-player id="player-cta" [(playing)]="b" [progress]="progress()" [time]="time()" />
        <ruby-slide-out-player id="player-b" buttonPaint="control" [(playing)]="c" [progress]="progress()" [time]="time()" />
      </sc-section>
    </sc-page>
  `,
  styles: [SIG_STYLES],
})
export class SigPlayerPage {
  protected readonly paint = signal<RubySlideOutPlayerPaint>('primary');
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
