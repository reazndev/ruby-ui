import { ChangeDetectionStrategy, Component, ElementRef, computed, input, viewChild } from '@angular/core';
import { motionBlur } from '../../foundations/motion/effects';
import { RU_DURATION } from '../../foundations/motion/motion';
import { RuNumberFlow, RuNumberFlowVariant } from '../numberflow/number-flow';
import { RuPreloader } from './preloader';

/**
 * - `corner`: a large count in the bottom corner over a hairline bar; the panel lifts away.
 * - `ring`: the count inside a progress ring; the panel closes into the ring like an iris.
 * - `rise`: a ruby fill rises with the count riding its edge; at 100 the filled panel slides up.
 */
export type RuCounterPreloaderVariant = 'corner' | 'ring' | 'rise';

const PERCENT: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 0 };
/** Each version counts with its own number flow. */
const FLOW: Record<RuCounterPreloaderVariant, RuNumberFlowVariant> = { corner: 'roll', ring: 'drop', rise: 'spin' };

/**
 * A full-cover preloader that counts to 100 with a number flow, then reveals the page.
 *
 *   <ru-counter-preloader [progress]="loaded()" (done)="ready.set(true)" />
 */
@Component({
  selector: 'ru-counter-preloader',
  imports: [RuNumberFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './counter-preloader.scss',
  template: `
    <div #panel class="panel" [style.--p]="value()">
      @switch (variant()) {
        @case ('ring') {
          <svg class="ring" viewBox="0 0 120 120" aria-hidden="true">
            <circle class="track" cx="60" cy="60" r="54" />
            <circle class="arc" cx="60" cy="60" r="54" pathLength="1" />
          </svg>
        }
        @case ('rise') {
          <div class="fill"></div>
        }
        @default {
          <div class="bar"></div>
        }
      }
      <ru-number-flow
        #count
        class="count"
        [class.inside]="value() > 0.9"
        [value]="value()"
        [format]="percentFormat"
        [variant]="flow()"
      />
    </div>
  `,
  host: { class: 'ru-counter-preloader', '[attr.data-variant]': 'variant()' },
})
export class RuCounterPreloader extends RuPreloader {
  readonly variant = input<RuCounterPreloaderVariant>('corner');

  protected readonly introBase = RU_DURATION.morph * 4;
  protected readonly exitBase = RU_DURATION.morph * 1.6;
  protected readonly percentFormat = PERCENT;
  protected readonly flow = computed(() => FLOW[this.variant()]);

  private readonly count = viewChild.required('count', { read: ElementRef<HTMLElement> });

  protected override onExit(duration: number): void {
    if (duration && this.variant() !== 'ring') motionBlur(this.count().nativeElement, duration * 0.6, 1.2, 'y');
  }
}
