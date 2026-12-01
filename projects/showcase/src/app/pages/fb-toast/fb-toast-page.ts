import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  RuButton,
  RuPickOption,
  RuSegmented,
  RuSelect,
  RuSwitch,
  RuToastBadge,
  RuToastCard,
  RuToastData,
  RuToastPlacement,
  RuToastStatus,
  RuToaster,
  RuToggle,
  ruRotateCw,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

const SAMPLES: Record<RuToastStatus, RuToastData> = {
  success: { title: 'Deployed', body: 'main is live on production', status: 'success' },
  warning: { title: 'Credits low', body: '12% left this month', status: 'warning' },
  info: { title: 'Synced', body: 'Pulled 3 changes from origin', status: 'info' },
  danger: { title: 'Build failed', body: '2 errors in app.ts', status: 'danger' },
  loading: { title: 'Deploying', body: 'Building the preview', status: 'loading' },
  neutral: { title: 'Invite sent', body: 'mara@ruby.dev can join now', status: 'neutral' },
};

const PLACEMENTS: RuPickOption<RuToastPlacement>[] = [
  { value: 'bottom-end', label: 'Bottom end' },
  { value: 'bottom-center', label: 'Bottom center' },
  { value: 'bottom-start', label: 'Bottom start' },
  { value: 'top-end', label: 'Top end' },
  { value: 'top-center', label: 'Top center' },
  { value: 'top-start', label: 'Top start' },
];

@Component({
  selector: 'sc-fb-toast-page',
  imports: [SC_KIT, RuToastCard, RuButton, RuSegmented, RuToggle, RuSelect, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toast" lede="A Sonner-like stack with a notched badge: hover opens it and pauses the timers, swipe dismisses.">
      <sc-section title="Stack">
        <div class="controls">
          <button ruButton variant="primary" (click)="show()">Show</button>
          <button ruButton [icon]="retry" (click)="promise()">Promise</button>
          <ru-select class="place" [options]="placements" [(value)]="placement" aria-label="Placement" />
          <ru-segmented [value]="badge()" (valueChange)="badge.set($event ?? 'notch')" aria-label="Badge">
            <button ruToggle="notch">Notch</button>
            <button ruToggle="inline">Inline</button>
            <button ruToggle="none">None</button>
          </ru-segmented>
          <ru-switch [(checked)]="tint">Tint</ru-switch>
          <ru-switch [(checked)]="withAction">Action</ru-switch>
          <ru-segmented [value]="duration()" (valueChange)="duration.set($event ?? 4000)" aria-label="Duration">
            @for (d of durations; track d) {
              <button [ruToggle]="d">{{ d / 1000 }} s</button>
            }
          </ru-segmented>
          <ru-segmented [value]="status()" (valueChange)="status.set($event ?? 'success')" aria-label="Status">
            @for (s of statusOrder; track s) {
              <button [ruToggle]="s">{{ s }}</button>
            }
          </ru-segmented>
        </div>
      </sc-section>

      <sc-section title="Statuses">
        <div class="grid">
          @for (s of statuses; track s.title) {
            <ru-toast-card [status]="s.status!" [heading]="s.title" [body]="s.body" />
          }
        </div>
      </sc-section>

      <sc-section title="Inline badge">
        <div class="grid">
          @for (s of statuses; track s.title) {
            <ru-toast-card badge="inline" [status]="s.status!" [heading]="s.title" [body]="s.body" />
          }
          <ru-toast-card badge="inline" status="danger" heading="Build failed" body="2 errors in app.ts" actionLabel="Logs" closable />
          <ru-toast-card badge="inline" status="success" heading="Saved" />
        </div>
      </sc-section>

      <sc-section title="No badge">
        <div class="grid">
          @for (s of statuses; track s.title) {
            <ru-toast-card badge="none" [status]="s.status!" [heading]="s.title" [body]="s.body" />
          }
          <ru-toast-card badge="none" status="neutral" heading="Invite sent" body="mara@ruby.dev can join now" actionLabel="Undo" closable />
          <ru-toast-card badge="none" status="success" heading="Saved" />
        </div>
      </sc-section>

      <sc-section title="Tinted">
        <div class="grid">
          @for (s of statuses; track s.title) {
            <ru-toast-card badge="none" tint [status]="s.status!" [heading]="s.title" [body]="s.body" />
          }
          <ru-toast-card badge="none" tint status="neutral" heading="Invite sent" body="mara@ruby.dev can join now" actionLabel="Undo" closable />
          <ru-toast-card badge="inline" tint status="success" heading="Deployed" body="main is live on production" />
          <ru-toast-card tint status="danger" heading="Build failed" body="2 errors in app.ts" actionLabel="Logs" />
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
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; }
    .place { min-width: 156px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 20px 16px; width: 100%; align-items: center; }
  `,
})
export class FbToastPage {
  private readonly toaster = inject(RuToaster);
  private count = 0;
  private wins = 0;

  protected readonly retry = ruRotateCw;
  protected readonly placements = PLACEMENTS;
  protected readonly placement = signal<RuToastPlacement>('bottom-end');
  protected readonly status = signal<RuToastStatus>('success');
  protected readonly badge = signal<RuToastBadge>('notch');
  protected readonly tint = signal(false);
  protected readonly withAction = signal(false);
  protected readonly duration = signal(4000);
  protected readonly durations = [2000, 4000, 10000];
  protected readonly statusOrder: RuToastStatus[] = ['success', 'warning', 'info', 'danger', 'neutral'];
  protected readonly statuses: RuToastData[] = [
    SAMPLES.success,
    SAMPLES.warning,
    SAMPLES.info,
    SAMPLES.danger,
    SAMPLES.loading,
    { title: 'Saved', body: 'All changes are stored', status: 'neutral' },
    { title: 'Export finished with warnings', body: '3 of 1,204 rows were skipped because their dates could not be read. Download the log to see which.', status: 'warning' },
  ];

  protected show(): void {
    const pick = this.count++ === 0 ? this.status() : this.statusOrder[(this.statusOrder.indexOf(this.status()) + this.count - 1) % this.statusOrder.length];
    const base = SAMPLES[pick];
    this.toaster.show({
      ...base,
      placement: this.placement(),
      badge: this.badge(),
      tint: this.tint(),
      duration: this.duration(),
      action: this.withAction() ? { label: pick === 'danger' ? 'Logs' : 'Undo', run: () => {} } : undefined,
    });
  }

  protected promise(): void {
    const ok = this.wins++ % 3 !== 2;
    const task = new Promise<number>((resolve, reject) => setTimeout(() => (ok ? resolve(3) : reject()), 2200));
    this.toaster
      .promise(
        task,
        {
          loading: { title: 'Deploying', body: 'Building the preview' },
          success: (n) => ({ title: 'Deployed', body: `Preview ready in ${n}s` }),
          error: { title: 'Deploy failed', body: 'The build timed out', action: { label: 'Retry', run: () => this.promise() } },
        },
        { placement: this.placement(), badge: this.badge(), tint: this.tint() },
      )
      .catch(() => {});
  }
}
