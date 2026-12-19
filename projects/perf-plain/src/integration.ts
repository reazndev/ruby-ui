import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyCodeBlock } from '@reazndev/ruby-ui/data';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubyTabsImports } from '@reazndev/ruby-ui/navigation';

@Component({
  selector: 'perf-integration',
  imports: [RubyTabsImports, RubyCard, RubyCodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Integration</h1>
    <ruby-card>
      <h2 rubyCardHeader>Receive delivery events</h2>
      <ruby-tabs [(value)]="tab">
        <ruby-tab-list aria-label="Webhook setup">
          <button
            rubyTab
            value="handler"
            >Handler</button
          >
          <button
            rubyTab
            value="payload"
            >Payload</button
          >
        </ruby-tab-list>
        <div
          rubyTabPanel
          value="handler"
        >
          <ruby-code-block
            filename="handler.ts"
            lang="ts"
            [code]="handler"
          />
        </div>
        <div
          rubyTabPanel
          value="payload"
        >
          <ruby-code-block
            filename="delivery.json"
            lang="json"
            [code]="payload"
          />
        </div>
      </ruby-tabs>
    </ruby-card>
  `,
})
export class Integration {
  protected readonly tab = signal('handler');
  protected readonly handler = `type Delivery = {
  id: string;
  status: 'pending' | 'delivered';
};

export function describe(event: Delivery): string {
  return event.id + ': ' + event.status;
}`;
  protected readonly payload = JSON.stringify({ id: 'evt_0187', status: 'delivered' }, null, 2);
}
