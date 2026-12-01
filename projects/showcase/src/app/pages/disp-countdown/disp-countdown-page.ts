import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { RuButton, RuCountdown, RuSwitch } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-disp-countdown-page',
  imports: [SC_KIT, RuCountdown, RuButton, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Countdown" lede="Counts down to a moment or through a span of time. Each unit rolls down with the sliding number, and wrapping units (00 → 59) keep rolling the same way. Screen readers get the time left in words, never every second.">
      <sc-section title="To a moment, tiles">
        <ru-countdown [to]="launch" look="tiles" />
      </sc-section>

      <sc-section title="A duration, inline">
        <div class="timer">
          <ru-countdown #timer class="big" [duration]="duration()" format="ms" [paused]="paused()" (ended)="ended.set(true)" />
          <div class="row">
            <ru-switch [checked]="paused()" (checkedChange)="paused.set($event)">Paused</ru-switch>
            <button ruButton size="sm" (click)="restart()">Restart</button>
            <button ruButton size="sm" (click)="duration.set(12_000); ended.set(false)">12 s</button>
            <button ruButton size="sm" (click)="duration.set(5 * 60_000); ended.set(false)">5 min</button>
          </div>
          <p class="note">{{ ended() ? 'Ended.' : 'Running.' }}</p>
        </div>
      </sc-section>

      <sc-section title="Tiles, hours, finished">
        <ru-countdown [duration]="2 * 3600_000 + 15 * 60_000" format="hms" look="tiles" [unitLabels]="{ h: 'hrs' }" />
        <ru-countdown [to]="past" look="tiles" format="ms" />
      </sc-section>

      <sc-section title="In a sentence">
        <p class="m">Early-bird pricing ends in <ru-countdown [to]="soon" format="hms" />.</p>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .timer { display: grid; gap: 12px; }
    .big { font-size: 44px; font-weight: 600; letter-spacing: -0.02em; }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .note { margin: 0; color: var(--fg-3); font-size: 12.5px; }
    .m { margin: 0; color: var(--fg-2); font-size: 15px; }
    .m ru-countdown { color: var(--fg); font-weight: 600; }
  `,
})
export class DispCountdownPage {
  protected readonly launch = new Date(Date.now() + 3 * 86_400_000 + 4 * 3_600_000 + 12 * 60_000);
  protected readonly soon = new Date(Date.now() + 5 * 3_600_000 + 42 * 60_000);
  protected readonly past = new Date(Date.now() - 1000);
  protected readonly duration = signal(5 * 60_000);
  protected readonly paused = signal(false);
  protected readonly ended = signal(false);
  private readonly timer = viewChild.required<RuCountdown>('timer');

  protected restart(): void {
    this.ended.set(false);
    this.timer().restart();
  }
}
