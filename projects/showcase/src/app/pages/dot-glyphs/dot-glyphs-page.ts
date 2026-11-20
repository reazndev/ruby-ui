import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuDotBattery, RuDotCountdown, ruPlug } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScDotAction, every } from '../dot-kit/dot-kit';

const TOTAL = 90;
const LEVELS = [86, 54, 18, 100];

@Component({
  selector: 'sc-dot-glyphs-page',
  imports: [SC_KIT, RuDotCountdown, RuDotBattery, ScDotAction],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Glyph widgets">
      <sc-versions>
        <sc-version name="A" label="Countdown digits">
          <ru-dot-countdown [remaining]="remaining()" [total]="total" [dot]="5" />
        </sc-version>
        <sc-version name="B" label="Countdown ring">
          <ru-dot-countdown [remaining]="remaining()" [total]="total" variant="ring" [dot]="5" />
        </sc-version>
        <sc-version name="C" label="Battery">
          <button class="battery" type="button" aria-label="Next level" (click)="nextLevel()">
            <ru-dot-battery label="Battery" [value]="level()" [charging]="charging()" [dot]="7" />
          </button>
          <button scDotAction [icon]="plug" [label]="charging() ? 'Unplug' : 'Plug in'" [attr.aria-pressed]="charging()" (click)="charging.set(!charging())"></button>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .battery { padding: 0; border: 0; background: none; cursor: pointer; border-radius: 8px; }
    [aria-pressed='true'] { color: var(--accent-fg); }
  `,
})
export class DotGlyphsPage {
  protected readonly plug = ruPlug;
  protected readonly total = TOTAL;
  protected readonly remaining = signal(TOTAL - 13);
  protected readonly level = signal(LEVELS[0]);
  protected readonly charging = signal(true);

  constructor() {
    every(1000, () => this.remaining.update((s) => (s <= 0 ? TOTAL : s - 1)));
  }

  protected nextLevel(): void {
    this.level.update((l) => LEVELS[(LEVELS.indexOf(l) + 1) % LEVELS.length]);
  }
}
