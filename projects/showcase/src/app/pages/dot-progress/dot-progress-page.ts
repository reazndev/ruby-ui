import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RuDotBar, RuDotPercent, RuDotRing, ruPlay, ruRotateCcw } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScDotAction } from '../dot-kit/dot-kit';

@Component({
  selector: 'sc-dot-progress-page',
  imports: [SC_KIT, RuDotBar, RuDotRing, RuDotPercent, ScDotAction],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dot progress">
      <div class="controls">
        <input type="range" min="0" max="100" aria-label="Value" [value]="value()" (input)="set(+$any($event.target).value)" />
        <button scDotAction [icon]="play" label="Run" (click)="run()"></button>
        <button scDotAction [icon]="reset" label="Reset" (click)="set(0)"></button>
      </div>
      <sc-versions>
        <sc-version name="A" label="Dot bar">
          <ru-dot-bar label="Upload" [value]="value()" [cols]="28" [dot]="6" />
        </sc-version>
        <sc-version name="B" label="Dot ring">
          <ru-dot-ring label="Upload" [value]="value()" [dot]="6" />
        </sc-version>
        <sc-version name="C" label="Readout">
          <div class="readout">
            <ru-dot-percent label="Upload" [value]="value()" [dot]="5" [color]="3" />
            <ru-dot-bar label="Upload" [value]="value()" [cols]="23" [rows]="1" [dot]="5" />
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; align-items: center; gap: 8px; }
    input[type='range'] { width: min(260px, 60vw); accent-color: var(--accent); }
    .readout { display: flex; flex-direction: column; align-items: flex-end; gap: 12px; }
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
