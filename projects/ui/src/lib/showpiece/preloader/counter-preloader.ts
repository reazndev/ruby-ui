import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';

import { RubyPreloader } from './preloader';
import { RubySlidingNumber } from '../../effects/sliding-number';
import { motionBlur } from '../../foundations/motion/effects';
import { RUBY_DURATION } from '../../foundations/motion/motion';

/**
 * - `corner`: a large count in the bottom corner over a hairline bar; the panel lifts away.
 * - `ring`: the count inside a progress ring; the panel closes into the ring like an iris.
 * - `rise`: a ruby fill rises with the count riding its edge; at 100 the filled panel slides up.
 */
export type RubyCounterPreloaderVariant = 'corner' | 'ring' | 'rise';

const PERCENT: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 0 };

/**
 * A full-cover preloader that counts to 100 with a sliding number, then reveals the page.
 *
 *   <ruby-counter-preloader [progress]="loaded()" (done)="ready.set(true)" />
 */
@Component({
  selector: 'ruby-counter-preloader',
  imports: [RubySlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './counter-preloader.scss',
  template: `
    <div
      class="panel"
      [style.--p]="value()"
    >
      @switch (variant()) {
        @case ('ring') {
          <svg
            class="ring"
            viewBox="0 0 120 120"
            aria-hidden="true"
          >
            <circle
              class="track"
              cx="60"
              cy="60"
              r="54"
            />
            <circle
              class="arc"
              cx="60"
              cy="60"
              r="54"
              pathLength="1"
            />
          </svg>
        }
        @case ('rise') {
          <div class="fill"></div>
        }
        @default {
          <div class="bar"></div>
        }
      }
      <!-- A fresh count per run, so a replay starts at 0 instead of rolling down from 100. -->
      @for (run of [run()]; track 'run:' + run) {
        <ruby-sliding-number
          class="count"
          [value]="value()"
          [format]="percentFormat"
          [announce]="false"
        />
        @if (variant() === 'rise') {
          <!-- A light copy clipped to the fill, so the digits change colour exactly where the fill passes them. -->
          <div
            class="lit"
            aria-hidden="true"
            ><ruby-sliding-number
              class="count"
              [value]="value()"
              [format]="percentFormat"
              [announce]="false"
          /></div>
        }
      }
    </div>
  `,
  host: { class: 'ruby-counter-preloader', '[attr.data-variant]': 'variant()' },
})
export class RubyCounterPreloader extends RubyPreloader {
  readonly variant = input<RubyCounterPreloaderVariant>('corner');

  protected readonly introBase = RUBY_DURATION.morph * 4;
  protected readonly exitBase = RUBY_DURATION.morph * 1.6;
  // The count lands on 100 before the panel leaves.
  protected override readonly holdBase = RUBY_DURATION.morph;
  protected readonly percentFormat = PERCENT;
  protected readonly run = signal(0);

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  override play(): void {
    this.run.update((n) => n + 1);
    super.play();
  }

  protected override onExit(duration: number): void {
    if (duration === 0 || this.variant() === 'ring') {
      return;
    }
    this.host
      .querySelectorAll<HTMLElement>('.count')
      .forEach((count) => motionBlur(count, duration * 0.6, 1.2, 'y'));
  }
}
