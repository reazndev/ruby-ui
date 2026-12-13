import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import {
  RubyToastCard,
  RubyToastData,
  RubyToastPlacement,
  RubyToastStatus,
  RubyToaster,
} from '@reazndev/ruby-ui/feedback';
import { rubyRotateCw } from '@reazndev/ruby-ui/icons';
import { RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '../../kit/kit';

const SAMPLES: Record<RubyToastStatus, RubyToastData> = {
  success: { title: 'Link copied', status: 'success' },
  warning: { title: 'Credits are running low', status: 'warning' },
  info: { title: 'Pulled 3 changes from origin', status: 'info' },
  danger: { title: 'Can’t save while offline', status: 'danger' },
  loading: { title: 'Publishing', status: 'loading' },
  neutral: { title: 'Block deleted', status: 'neutral' },
};

const PLACEMENTS: RubyPickOption<RubyToastPlacement>[] = [
  { value: 'bottom-end', label: 'Bottom end' },
  { value: 'bottom-center', label: 'Bottom center' },
  { value: 'bottom-start', label: 'Bottom start' },
  { value: 'top-end', label: 'Top end' },
  { value: 'top-center', label: 'Top center' },
  { value: 'top-start', label: 'Top start' },
];

@Component({
  selector: 'sc-fb-toast-page',
  imports: [SC_KIT, RubyToastCard, RubyButton, RubySegmented, RubyToggle, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toast" lede="One-line pills in a Sonner-like stack: hover fans it out and pauses the timers, swipe dismisses.">
      <sc-section title="Stack">
        <div class="controls">
          <ruby-select class="place" [options]="placements" [(value)]="placement" aria-label="Placement" />
          <ruby-switch [(checked)]="withAction">Action</ruby-switch>
          <ruby-segmented [value]="duration()" (valueChange)="duration.set($event ?? 4000)" aria-label="Duration">
            @for (d of durations; track d) {
              <button [rubyToggle]="d">{{ d / 1000 }} s</button>
            }
          </ruby-segmented>
          <ruby-segmented [value]="status()" (valueChange)="status.set($event ?? 'success')" aria-label="Status">
            @for (s of statusOrder; track s) {
              <button [rubyToggle]="s">{{ s }}</button>
            }
          </ruby-segmented>
        </div>
        <button rubyButton variant="primary" (click)="show()">Show</button>
        <button rubyButton [icon]="retry" (click)="promise()">Promise</button>
      </sc-section>

      <sc-section title="Statuses">
        <div class="grid">
          @for (s of statuses; track s.title) {
            <ruby-toast-card [status]="s.status!" [heading]="s.title" />
          }
        </div>
      </sc-section>

      <sc-section title="With action and dismiss">
        <div class="grid">
          <ruby-toast-card heading="Block deleted" actionLabel="Undo" closable />
          <ruby-toast-card status="danger" heading="Can’t save while offline" actionLabel="Retry" closable />
          <ruby-toast-card status="success" heading="Your CV is live" actionLabel="Open" closable />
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
  private readonly toaster = inject(RubyToaster);
  private count = 0;
  private wins = 0;

  protected readonly retry = rubyRotateCw;
  protected readonly placements = PLACEMENTS;
  protected readonly placement = signal<RubyToastPlacement>('bottom-end');
  protected readonly status = signal<RubyToastStatus>('success');
  protected readonly withAction = signal(false);
  protected readonly duration = signal(4000);
  protected readonly durations = [2000, 4000, 10000];
  protected readonly statusOrder: RubyToastStatus[] = ['success', 'warning', 'info', 'danger', 'neutral'];
  protected readonly statuses: RubyToastData[] = [
    SAMPLES.success,
    SAMPLES.warning,
    SAMPLES.info,
    SAMPLES.danger,
    SAMPLES.loading,
    SAMPLES.neutral,
    { title: 'Export finished, but 3 of 1,204 rows were skipped because their dates could not be read', status: 'warning' },
  ];

  protected show(): void {
    const pick = this.count++ === 0 ? this.status() : this.statusOrder[(this.statusOrder.indexOf(this.status()) + this.count - 1) % this.statusOrder.length];
    const base = SAMPLES[pick];
    this.toaster.show({
      ...base,
      placement: this.placement(),
      duration: this.duration(),
      action: this.withAction() ? { label: pick === 'danger' ? 'Retry' : 'Undo', run: () => {} } : undefined,
    });
  }

  protected promise(): void {
    const ok = this.wins++ % 3 !== 2;
    const task = new Promise<number>((resolve, reject) => setTimeout(() => (ok ? resolve(3) : reject()), 2200));
    this.toaster
      .promise(
        task,
        {
          loading: 'Publishing',
          success: (n) => ({ title: `Published in ${n} s`, action: { label: 'Open', run: () => {} } }),
          error: { title: 'Publish timed out', action: { label: 'Retry', run: () => this.promise() } },
        },
        { placement: this.placement() },
      )
      .catch(() => {});
  }
}
