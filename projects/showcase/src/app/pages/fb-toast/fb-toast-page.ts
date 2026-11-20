import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RuButton, RuToastCard, RuToastData, RuToaster, ruRotateCw } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const SAMPLES: RuToastData[] = [
  { title: 'Deployed', body: 'main is live on production', status: 'success' },
  { title: 'Invite sent', body: 'mara@ruby.dev can join now', action: { label: 'Undo', run: () => {} } },
  { title: 'Build failed', body: '2 errors in app.ts', status: 'danger', action: { label: 'Logs', run: () => {} } },
  { title: 'Credits low', body: '12% left this month', status: 'warning' },
  { title: 'Synced', body: 'Pulled 3 changes from origin', status: 'info' },
];

@Component({
  selector: 'sc-fb-toast-page',
  imports: [SC_KIT, RuToastCard, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toast" lede="A Sonner-like stack with a notched badge: hover opens it and pauses the timers, swipe dismisses.">
      <sc-section title="Stack">
        <button ruButton (click)="show()">Show</button>
        <button ruButton [icon]="retry" (click)="promise()">Promise</button>
      </sc-section>

      <sc-section title="Statuses">
        <div class="grid">
          @for (s of statuses; track s.status) {
            <ru-toast-card [status]="s.status!" [heading]="s.title" [body]="s.body" />
          }
        </div>
      </sc-section>

      <sc-section title="With action and dismiss">
        <div class="grid">
          <ru-toast-card status="danger" heading="Build failed" body="2 errors in app.ts" actionLabel="Logs" closable />
          <ru-toast-card status="neutral" heading="Invite sent" body="mara@ruby.dev can join now" actionLabel="Undo" closable />
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 20px 16px; width: 100%; align-items: center; }
  `,
})
export class FbToastPage {
  private readonly toaster = inject(RuToaster);
  private count = 0;
  private wins = 0;

  protected readonly retry = ruRotateCw;
  protected readonly statuses: RuToastData[] = [
    { title: 'Deployed', body: 'main is live on production', status: 'success' },
    { title: 'Credits low', body: '12% left this month', status: 'warning' },
    { title: 'Synced', body: 'Pulled 3 changes', status: 'info' },
    { title: 'Build failed', body: '2 errors in app.ts', status: 'danger' },
    { title: 'Deploying', body: 'Building the preview', status: 'loading' },
    { title: 'Saved', body: 'All changes are stored', status: 'neutral' },
  ];

  protected show(): void {
    this.toaster.show(SAMPLES[this.count++ % SAMPLES.length]);
  }

  protected promise(): void {
    const ok = this.wins++ % 3 !== 2;
    const task = new Promise<number>((resolve, reject) => setTimeout(() => (ok ? resolve(3) : reject()), 2200));
    this.toaster
      .promise(task, {
        loading: { title: 'Deploying', body: 'Building the preview' },
        success: (n) => ({ title: 'Deployed', body: `Preview ready in ${n}s` }),
        error: { title: 'Deploy failed', body: 'The build timed out', action: { label: 'Retry', run: () => this.promise() } },
      })
      .catch(() => {});
  }
}
