import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyLineChart } from '@reazndev/ruby-ui/charts';
import { RubyCard } from '@reazndev/ruby-ui/layout';

@Component({
  selector: 'perf-traffic',
  imports: [RubyCard, RubyLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Traffic</h1>
    <ruby-card>
      <h2 rubyCardHeader>Deliveries by day</h2>
      <ruby-line-chart
        aria-label="Daily deliveries by region"
        [labels]="days"
        [series]="series"
      />
    </ruby-card>
  `,
})
export class Traffic {
  protected readonly days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  protected readonly series = [
    { name: 'Zürich', values: [120, 170, 150, 210, 190, 146, 125] },
    { name: 'Stockholm', values: [93, 123, 172, 130, 173, 117, 108] },
  ];
}
