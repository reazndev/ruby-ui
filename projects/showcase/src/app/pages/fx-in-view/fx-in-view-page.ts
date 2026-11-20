import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuInView, RuSegmented, RuStagger, RuToggle, ruRotateCcw } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

@Component({
  selector: 'sc-fx-in-view-page',
  imports: [FX_IMPORTS, RuInView, RuStagger, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="In view and stagger" lede="Entrances run once, when scrolled into view.">
      <div class="fx-controls">
        <button class="fx-btn" ruShape ruInteractive ruLayer="1" ruPaint="control" (click)="run.set(run() + 1)">
          <ru-icon [icon]="ruRotateCcw" /> Replay
        </button>
        <ru-segmented aria-label="Stagger step" [value]="'' + step()" (valueChange)="$event && setStep(+$event)">
          <button ruToggle="25">25 ms</button>
          <button ruToggle="50">50 ms</button>
          <button ruToggle="100">100 ms</button>
        </ru-segmented>
      </div>

      <sc-section>
        @for (r of [run()]; track r) {
          <div class="scroller" tabindex="0" aria-label="Entrance demo">
            <p class="hint fx-muted">Scroll</p>
            <div class="fx-card hero" ruShape ruLayer="1" ruInView>
              <b>Release 0.4</b>
              <span class="fx-muted">Shape engine, tokens and motion.</span>
            </div>
            <ul class="list" ruStagger [ruStaggerStep]="step()">
              @for (item of items; track item) {
                <li class="fx-card" ruShape ruLayer="1">{{ item }}</li>
              }
            </ul>
          </div>
        }
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .scroller {
        width: 100%;
        height: 300px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 4px 6px 16px;
        box-sizing: border-box;
      }
      .hint { flex: none; height: 260px; margin: 0; display: grid; place-items: center; font-size: 13px; }
      .list { display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; list-style: none; }
      .list .fx-card { padding: 12px 16px; }
    `,
  ],
})
export class FxInViewPage {
  protected readonly run = signal(0);
  protected readonly step = signal(50);
  protected readonly items = ['Tokens', 'Shape engine', 'Motion', 'Icons', 'Effects'];
  protected readonly ruRotateCcw = ruRotateCcw;

  protected setStep(ms: number): void {
    this.step.set(ms);
    this.run.update((r) => r + 1);
  }
}
