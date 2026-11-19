import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RuButton, RuToastCard, RuToastData, RuToastVariant, RuToaster, ruRotateCw } from '@ruby/ui';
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
  imports: [SC_KIT, RuToastCard, RuButton, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toast" lede="A Sonner-like stack: hover opens it and pauses the timers, swipe dismisses.">
      <sc-versions>
        <sc-version name="A" label="Notched badge">
          <ru-toast-card class="preview" variant="notch" status="success" heading="Deployed" body="main is live on production" />
          <ng-container *ngTemplateOutlet="controls; context: { $implicit: 'notch' }" />
        </sc-version>
        <sc-version name="B" label="Island pill">
          <ru-toast-card class="preview" variant="island" status="success" heading="Deployed" body="main is live on production" actionLabel="Open" />
          <ng-container *ngTemplateOutlet="controls; context: { $implicit: 'island' }" />
        </sc-version>
        <sc-version name="C" label="Countdown ring">
          <ru-toast-card class="preview" variant="ring" status="success" heading="Deployed" body="main is live" [timer]="8000" />
          <ng-container *ngTemplateOutlet="controls; context: { $implicit: 'ring' }" />
        </sc-version>
      </sc-versions>

      <ng-template #controls let-variant>
        <div class="row">
          <button ruButton size="sm" (click)="show(variant)">Show</button>
          <button ruButton size="sm" [icon]="retry" (click)="promise(variant)">Promise</button>
        </div>
      </ng-template>

      <sc-section title="Statuses">
        <div class="grid">
          @for (s of statuses; track s.status) {
            <ru-toast-card variant="notch" [status]="s.status!" [heading]="s.title" [body]="s.body" />
          }
        </div>
      </sc-section>

      <sc-section title="With action">
        <div class="grid">
          <ru-toast-card variant="notch" status="danger" heading="Build failed" body="2 errors in app.ts" actionLabel="Logs" />
          <ru-toast-card variant="island" status="neutral" heading="Invite sent" body="mara@ruby.dev can join now" actionLabel="Undo" open />
          <ru-toast-card variant="ring" status="neutral" heading="Invite sent" actionLabel="Undo" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .preview { width: 100%; max-width: 340px; }
    .row { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; width: 100%; }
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

  protected show(variant: RuToastVariant): void {
    this.toaster.show({ ...SAMPLES[this.count++ % SAMPLES.length], variant });
  }

  protected promise(variant: RuToastVariant): void {
    const ok = this.wins++ % 3 !== 2;
    const task = new Promise<number>((resolve, reject) => setTimeout(() => (ok ? resolve(3) : reject()), 2200));
    this.toaster
      .promise(
        task,
        {
          loading: { title: 'Deploying', body: 'Building the preview' },
          success: (n) => ({ title: 'Deployed', body: `Preview ready in ${n}s` }),
          error: { title: 'Deploy failed', body: 'The build timed out', action: { label: 'Retry', run: () => this.promise(variant) } },
        },
        { variant },
      )
      .catch(() => {});
  }
}
