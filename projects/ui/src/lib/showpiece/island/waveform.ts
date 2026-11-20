import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, numberAttribute } from '@angular/core';

/**
 * A live audio waveform: rounded bars that pulse out of step. It holds still at Instant.
 * Decorative; colour comes from `currentColor`.
 *
 *   <ru-waveform [bars]="5" />
 */
@Component({
  selector: 'ru-waveform',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ru-waveform', 'aria-hidden': 'true' },
  template: `
    @for (bar of list(); track bar) {
      <i [style.--i]="bar"></i>
    }
  `,
  styles: `
    .ru-waveform {
      display: inline-flex;
      align-items: center;
      gap: 2.5px;
      height: 16px;
    }
    .ru-waveform i {
      width: 3px;
      height: 100%;
      border-radius: 2px;
      background: currentColor;
      transform-origin: 50% 50%;
      scale: 1 0.35;
      animation: ru-wave calc(900ms * var(--speed, 1)) var(--ease-io) infinite alternate;
      animation-delay: calc(var(--i) * -170ms * var(--speed, 1));
    }
    .ru-waveform i:nth-child(3n + 1) { animation-duration: calc(760ms * var(--speed, 1)); }
    .ru-waveform i:nth-child(3n + 2) { animation-duration: calc(1040ms * var(--speed, 1)); }
    :root[data-speed='0'] .ru-waveform i { animation: none; scale: 1 calc(0.3 + 0.12 * var(--i)); }
    @keyframes ru-wave {
      from { scale: 1 0.25; }
      to { scale: 1 1; }
    }
  `,
  encapsulation: ViewEncapsulation.None,
})
export class RuWaveform {
  readonly bars = input(5, { transform: numberAttribute });
  protected readonly list = computed(() => Array.from({ length: this.bars() }, (_, i) => i));
}
