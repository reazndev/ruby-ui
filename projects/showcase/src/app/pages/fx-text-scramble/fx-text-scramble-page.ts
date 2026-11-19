import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuTextReveal, RuTextScramble, ruRotateCcw } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

const LINES = ['Deploying to production', 'Build passed in 42s', 'main is live'];
const QUOTE = 'Components that feel tactile, quick and quiet, in both themes and at every speed.';

@Component({
  selector: 'sc-fx-text-scramble-page',
  imports: [FX_IMPORTS, RuTextScramble, RuTextReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Text scramble and reveal" lede="Text that arrives instead of appearing.">
      <div class="fx-controls">
        <button class="fx-btn" ruShape ruInteractive ruLayer="1" ruPaint="control" (click)="next()">
          <ru-icon [icon]="ruRotateCcw" /> Next
        </button>
      </div>

      <sc-versions>
        <sc-version name="A" label="Scramble sweep">
          <ru-text-scramble class="line" [text]="line()" />
        </sc-version>
        <sc-version name="B" label="Scramble random">
          <ru-text-scramble class="line" [text]="line()" variant="random" />
        </sc-version>
      </sc-versions>

      <sc-versions>
        @for (v of reveals; track v.entrance) {
          <sc-version [name]="v.name" [label]="v.label">
            @for (r of [run()]; track r) {
              <ru-text-reveal class="quote" [text]="quote" [entrance]="v.entrance" />
            }
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .line { font-size: 20px; font-weight: 600; letter-spacing: -0.01em; }
      .quote { max-width: 300px; font-size: 22px; font-weight: 600; line-height: 1.3; letter-spacing: -0.02em; }
    `,
  ],
})
export class FxTextScramblePage {
  protected readonly quote = QUOTE;
  protected readonly index = signal(0);
  protected readonly run = signal(0);
  protected readonly line = () => LINES[this.index()];
  protected readonly ruRotateCcw = ruRotateCcw;
  protected readonly reveals = [
    { name: 'C', label: 'Reveal blur', entrance: 'blur' },
    { name: 'D', label: 'Reveal spring', entrance: 'spring' },
  ] as const;

  protected next(): void {
    this.index.update((i) => (i + 1) % LINES.length);
    this.run.update((r) => r + 1);
  }
}
