import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RuDotBar, RuDotRing, RuIconButton, ruPlay, ruRotateCcw } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-dot-progress-page',
  imports: [SC_KIT, RuDotBar, RuDotRing, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dot progress" lede="A bar or a ring of dots. Changes grow from the old edge.">
      <div class="controls">
        <input type="range" min="0" max="100" aria-label="Value" [value]="value()" (input)="set(+$any($event.target).value)" />
        <button ruIconButton round [icon]="play" aria-label="Run" (click)="run()"></button>
        <button ruIconButton round [icon]="reset" aria-label="Reset" (click)="set(0)"></button>
      </div>
      <sc-versions>
        <sc-version name="Dot bar" label="ru-dot-bar, default">
          <ru-dot-bar label="Upload" [value]="value()" [cols]="28" [dot]="6" />
        </sc-version>
        <sc-version name="Dot ring" label="ru-dot-ring">
          <ru-dot-ring label="Upload" [value]="value()" [dot]="6" />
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
  styles: `
    .controls { display: flex; align-items: center; gap: 8px; }
    input[type='range'] { width: min(260px, 60vw); accent-color: var(--accent); }
    .sizes { display: flex; flex-wrap: wrap; align-items: center; gap: 28px; }
  `,
})
export class DotProgressPage {
  protected readonly play = ruPlay;
  protected readonly reset = ruRotateCcw;
  protected readonly value = signal(42);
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
