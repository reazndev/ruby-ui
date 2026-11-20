import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RU_DURATION, RU_SPEEDS, RuMotion } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-motion-page',
  imports: [SC_KIT],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Motion" lede="One global speed. Every duration is a base value times the speed.">
      <sc-section title="Durations at the current speed">
        <table>
          <tr>
            <th></th>
            @for (d of durations; track d[0]) {
              <th>{{ d[0] }}</th>
            }
          </tr>
          @for (s of speeds; track s.name; let i = $index) {
            <tr [class.current]="motion.speed() === i">
              <td>{{ s.name }}</td>
              @for (d of durations; track d[0]) {
                <td>{{ (d[1] * s.factor).toFixed(0) }} ms</td>
              }
            </tr>
          }
        </table>
      </sc-section>
    </sc-page>
  `,
  styles: `
    table { border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
    th, td { padding: 6px 14px; text-align: left; }
    th { color: var(--fg-3); font-weight: 600; }
    tr.current td { color: var(--accent-fg); font-weight: 600; }
  `,
})
export class MotionPage {
  protected readonly motion = inject(RuMotion);
  protected readonly speeds = RU_SPEEDS;
  protected readonly durations = Object.entries(RU_DURATION);
}
