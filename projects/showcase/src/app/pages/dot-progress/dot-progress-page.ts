import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { DotShape, RuDotBar, RuDotRing, RuIconButton, ruPlay, ruRotateCcw } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { DOT_COLORS, TWEAK_IMPORTS } from '../dot-kit/dot-kit';

@Component({
  selector: 'sc-dot-progress-page',
  imports: [SC_KIT, RuDotBar, RuDotRing, RuIconButton, TWEAK_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dot progress" lede="A bar or a ring of dots. Changes grow from the old edge.">
      <div class="tweak-controls">
        <sc-tweak-slider label="Value" [min]="0" [max]="100" [value]="value()" (valueChange)="set($event)" />
        <button ruIconButton round [icon]="play" aria-label="Run" (click)="run()"></button>
        <button ruIconButton round [icon]="reset" aria-label="Reset" (click)="set(0)"></button>
        <ru-segmented [value]="color()" (valueChange)="color.set($event ?? 0)" aria-label="Color">
          @for (c of colors; track c) {
            <button [ruToggle]="$index">{{ c }}</button>
          }
        </ru-segmented>
        <ru-segmented [value]="shape()" (valueChange)="shape.set($event ?? 'round')" aria-label="Shape">
          <button ruToggle="round">Round</button>
          <button ruToggle="square">Square</button>
        </ru-segmented>
        <sc-tweak-slider label="Dot" [min]="3" [max]="8" [(value)]="dot" />
      </div>
      <sc-versions>
        <sc-version name="Dot bar" label="ru-dot-bar, default">
          <ru-dot-bar label="Upload" [value]="value()" [cols]="28" [dot]="dot()" [shape]="shape()" [color]="color()" />
        </sc-version>
        <sc-version name="Dot ring" label="ru-dot-ring">
          <ru-dot-ring label="Upload" [value]="value()" [dot]="dot()" [shape]="shape()" [color]="color()" />
        </sc-version>
      </sc-versions>

      <sc-section title="Sizes">
        <div class="sizes">
          <ru-dot-bar label="Upload" [value]="value()" [cols]="40" [rows]="1" [dot]="3" />
          <ru-dot-bar label="Upload" [value]="value()" [cols]="20" [rows]="3" [dot]="8" />
          <ru-dot-ring label="Upload" [value]="value()" [size]="9" [dot]="3" text="" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../dot-kit/_tweak.scss',
  styles: `
    .sizes { display: flex; flex-wrap: wrap; align-items: center; gap: 28px; }
  `,
})
export class DotProgressPage {
  protected readonly play = ruPlay;
  protected readonly reset = ruRotateCcw;
  protected readonly colors = DOT_COLORS;
  protected readonly value = signal(42);
  protected readonly color = signal(0);
  protected readonly shape = signal<DotShape>('round');
  protected readonly dot = signal(6);
  private timer = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected set(v: number): void {
    clearInterval(this.timer);
    this.value.set(v);
  }

  /** Steps 0 → 100 in uneven jumps, like a real download. */
  protected run(): void {
    this.set(0);
    this.timer = window.setInterval(() => {
      const next = Math.min(100, this.value() + 3 + Math.round(Math.random() * 9));
      this.value.set(next);
      if (next === 100) clearInterval(this.timer);
    }, 420);
  }
}
