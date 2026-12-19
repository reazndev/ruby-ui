import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyInView, RubyStagger } from '@reazndev/ruby-ui/effects';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';

@Component({
  selector: 'sc-fx-in-view-page',
  imports: [FX_IMPORTS, RubyInView, RubyStagger, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="In view and stagger"
      lede="Entrances run once, when scrolled into view."
    >
      <sc-section title="Default">
        <div
          class="scroller"
          tabindex="0"
          aria-label="Entrance demo"
        >
          <p class="hint fx-muted">Scroll</p>
          <div
            class="fx-card hero"
            rubyShape
            rubyLayer="-1"
            rubyInView
          >
            <b>Release 0.4</b>
            <span class="fx-muted">Shape engine, tokens and motion.</span>
          </div>
          <ul
            class="list"
            rubyStagger
            [rubyStaggerStep]="50"
          >
            @for (item of items; track item) {
              <li
                class="fx-card"
                rubyShape
                rubyLayer="-1"
                >{{ item }}</li
              >
            }
          </ul>
        </div>
      </sc-section>

      <sc-section title="Fast stagger">
        <ng-container *rubyLazy>
          <div
            class="scroller"
            tabindex="0"
            aria-label="Entrance demo"
          >
            <p class="hint fx-muted">Scroll</p>
            <div
              class="fx-card hero"
              rubyShape
              rubyLayer="-1"
              rubyInView
            >
              <b>Release 0.4</b>
              <span class="fx-muted">Shape engine, tokens and motion.</span>
            </div>
            <ul
              class="list"
              rubyStagger
              [rubyStaggerStep]="25"
            >
              @for (item of items; track item) {
                <li
                  class="fx-card"
                  rubyShape
                  rubyLayer="-1"
                  >{{ item }}</li
                >
              }
            </ul>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Slow stagger">
        <ng-container *rubyLazy>
          <div
            class="scroller"
            tabindex="0"
            aria-label="Entrance demo"
          >
            <p class="hint fx-muted">Scroll</p>
            <div
              class="fx-card hero"
              rubyShape
              rubyLayer="-1"
              rubyInView
            >
              <b>Release 0.4</b>
              <span class="fx-muted">Shape engine, tokens and motion.</span>
            </div>
            <ul
              class="list"
              rubyStagger
              [rubyStaggerStep]="100"
            >
              @for (item of items; track item) {
                <li
                  class="fx-card"
                  rubyShape
                  rubyLayer="-1"
                  >{{ item }}</li
                >
              }
            </ul>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ step: step() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Step
            <ruby-select
              [options]="stepOptions"
              [value]="step()"
              (valueChange)="step.set($event ?? 50)"
              aria-label="Stagger step"
          /></label>
        </div>
        <ng-container *rubyLazy>
          @for (s of [step()]; track s) {
            <div
              class="scroller"
              tabindex="0"
              aria-label="Entrance demo"
            >
              <p class="hint fx-muted">Scroll</p>
              <div
                class="fx-card hero"
                rubyShape
                rubyLayer="-1"
                rubyInView
              >
                <b>Release 0.4</b>
                <span class="fx-muted">Shape engine, tokens and motion.</span>
              </div>
              <ul
                class="list"
                rubyStagger
                [rubyStaggerStep]="step()"
              >
                @for (item of items; track item) {
                  <li
                    class="fx-card"
                    rubyShape
                    rubyLayer="-1"
                    >{{ item }}</li
                  >
                }
              </ul>
            </div>
          }
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: `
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
    .hint {
      flex: none;
      height: 260px;
      margin: 0;
      display: grid;
      place-items: center;
      font-size: 13px;
    }
    .list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .list .fx-card {
      padding: 12px 16px;
    }
  `,
})
export class FxInViewPage {
  protected readonly stepOptions = [25, 50, 100].map((value) => ({ value, label: `${value} ms` }));
  protected readonly step = signal(50);
  protected readonly items = ['Tokens', 'Shape engine', 'Motion', 'Icons', 'Effects'];
}
