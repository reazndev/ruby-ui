import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuButton, RuSparkline, RuSparklineLook } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const SERIES = [
  [12, 14, 13, 17, 16, 21, 19, 24, 23, 27, 26, 31],
  [40, 38, 41, 36, 33, 35, 30, 28, 29, 25, 24, 22],
  [8, 9, 14, 12, 18, 16, 15, 22, 20, 26, 24, 25],
];

@Component({
  selector: 'sc-data-sparkline-page',
  imports: [SC_KIT, RuSparkline, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Sparkline" lede="A trend in a line of text.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="stats">
              @for (s of stats(); track s.label) {
                <div class="stat">
                  <span class="label">{{ s.label }}</span>
                  <span class="value">{{ s.value }}</span>
                  <ru-sparkline [look]="v.look" [values]="s.values" [class.down]="s.down" [attr.aria-label]="s.label + ' trend'" />
                </div>
              }
            </div>
          </sc-version>
        }
      </sc-versions>
      <sc-section>
        <button ruButton variant="secondary" (click)="shuffle()">Redraw</button>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .stats { display: grid; gap: 14px; width: 100%; max-width: 300px; }
    .stat { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 14px; }
    .label { color: var(--fg-2); font-size: 13px; }
    .value { color: var(--fg); font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
    ru-sparkline.down { color: var(--fg-3); }
  `,
})
export class DataSparklinePage {
  protected readonly versions: { name: string; label: string; look: RuSparklineLook }[] = [
    { name: 'A', label: 'Line and dot', look: 'line' },
    { name: 'B', label: 'Soft area', look: 'area' },
    { name: 'C', label: 'Tiny bars', look: 'bars' },
  ];
  private readonly series = signal(SERIES);
  protected readonly stats = computed(() => {
    const [a, b, c] = this.series();
    return [
      { label: 'Tokens', value: '1.4M', values: a, down: false },
      { label: 'Latency', value: '220ms', values: b, down: true },
      { label: 'Sessions', value: '106', values: c, down: false },
    ];
  });

  protected shuffle(): void {
    this.series.update((all) => all.map((s) => s.map((n) => Math.max(1, Math.round(n * (0.7 + Math.random() * 0.6))))));
  }
}
