import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuTimeField } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pick-time-field-page',
  imports: [SC_KIT, RuTimeField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Time field" lede="Hours and minutes you type or step with the arrows.">
      <sc-versions>
        <sc-version name="A" label="Tinted segment">
          <div class="col">
            <ru-time-field [(value)]="a" aria-label="Start" />
            <p class="note">{{ a() ?? '—' }}</p>
          </div>
        </sc-version>
        <sc-version name="B" label="Sliding thumb">
          <div class="col">
            <ru-time-field look="thumb" hour12 [(value)]="b" aria-label="Start" />
            <p class="note">{{ b() ?? '—' }}</p>
          </div>
        </sc-version>
        <sc-version name="C" label="Rolling digits">
          <div class="col">
            <ru-time-field look="roll" [(value)]="c" aria-label="Start" />
            <p class="note">{{ c() ?? '—' }}</p>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickTimeFieldPage {
  protected readonly a = signal<string | null>('09:30');
  protected readonly b = signal<string | null>('14:05');
  protected readonly c = signal<string | null>(null);
}
