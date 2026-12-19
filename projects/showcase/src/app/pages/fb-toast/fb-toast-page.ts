import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubyToastCard,
  type RubyToastData,
  RubyToaster,
  type RubyToastPlacement,
  type RubyToastStatus,
} from '@reazndev/ruby-ui/feedback';
import { rubyRotateCw } from '@reazndev/ruby-ui/icons';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const SAMPLES: Record<RubyToastStatus, RubyToastData> = {
  success: { title: 'Link copied', status: 'success' },
  warning: { title: 'Credits are running low', status: 'warning' },
  info: { title: 'Pulled 3 changes from origin', status: 'info' },
  danger: { title: 'Can’t save while offline', status: 'danger' },
  loading: { title: 'Publishing', status: 'loading' },
  neutral: { title: 'Block deleted', status: 'neutral' },
};

const PLACEMENTS: Array<RubyPickOption<RubyToastPlacement>> = [
  { value: 'bottom-end', label: 'Bottom end' },
  { value: 'bottom-center', label: 'Bottom center' },
  { value: 'bottom-start', label: 'Bottom start' },
  { value: 'top-end', label: 'Top end' },
  { value: 'top-center', label: 'Top center' },
  { value: 'top-start', label: 'Top start' },
];

@Component({
  selector: 'sc-fb-toast-page',
  imports: [SC_KIT, RubyToastCard, RubyButton, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Toast"
      lede="One-line pills in a Sonner-like stack: hover fans it out and pauses the timers, swipe dismisses."
    >
      <sc-section title="Stack">
        <button
          rubyButton
          variant="primary"
          (click)="show()"
          >Show</button
        >
        <button
          rubyButton
          [icon]="retry"
          (click)="promise()"
          >Promise</button
        >
      </sc-section>

      <sc-section title="With action">
        <ng-container *rubyLazy>
          <button
            rubyButton
            (click)="show(true)"
            >Show with action</button
          >
        </ng-container>
      </sc-section>

      <sc-section title="Duration">
        <ng-container *rubyLazy>
          @for (d of durations; track d) {
            <button
              rubyButton
              (click)="show(false, d)"
              >{{ d / 1000 }} s</button
            >
          }
        </ng-container>
      </sc-section>

      <sc-section title="Placement">
        <ng-container *rubyLazy>
          @for (p of placements; track p.value) {
            <button
              rubyButton
              (click)="show(false, 4000, p.value)"
              >{{ p.label }}</button
            >
          }
        </ng-container>
      </sc-section>

      <sc-section title="Statuses">
        <ng-container *rubyLazy>
          <div class="grid">
            <ruby-toast-card
              status="success"
              heading="Link copied"
            />
            <ruby-toast-card
              status="warning"
              heading="Credits are running low"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Info">
        <ng-container *rubyLazy>
          <ruby-toast-card
            status="info"
            heading="Pulled 3 changes from origin"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Danger">
        <ng-container *rubyLazy>
          <ruby-toast-card
            status="danger"
            heading="Can’t save while offline"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-toast-card
            status="loading"
            heading="Publishing"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Neutral">
        <ng-container *rubyLazy>
          <ruby-toast-card
            status="neutral"
            heading="Block deleted"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Long title">
        <ng-container *rubyLazy>
          <ruby-toast-card
            status="warning"
            heading="Export finished, but 3 of 1,204 rows were skipped because their dates could not be read"
          />
        </ng-container>
      </sc-section>

      <sc-section title="With action and dismiss">
        <ng-container *rubyLazy>
          <div class="grid">
            <ruby-toast-card
              heading="Block deleted"
              actionLabel="Undo"
              closable
            />
            <ruby-toast-card
              status="danger"
              heading="Can’t save while offline"
              actionLabel="Retry"
              closable
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Success with action">
        <ng-container *rubyLazy>
          <ruby-toast-card
            status="success"
            heading="Your CV is live"
            actionLabel="Open"
            closable
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ status: status(), closable: closable() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Status
            <ruby-select
              [options]="statusOptions"
              [value]="status()"
              (valueChange)="status.set($event ?? 'neutral')"
              aria-label="Status"
          /></label>
          <ruby-switch [(checked)]="closable">Closable</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-toast-card
            [status]="status()"
            [closable]="closable()"
            heading="Block deleted"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .ctrl {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--fg-2);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
      gap: 20px 16px;
      width: 100%;
      align-items: center;
    }
  `,
})
export class FbToastPage {
  private readonly toaster = inject(RubyToaster);
  private count = 0;
  private wins = 0;

  protected readonly retry = rubyRotateCw;
  protected readonly placements = PLACEMENTS;
  protected readonly status = signal<RubyToastStatus>('neutral');
  protected readonly closable = signal(false);
  protected readonly statusOptions = pickOptions([
    'success',
    'warning',
    'info',
    'danger',
    'loading',
    'neutral',
  ] as const);
  protected readonly durations = [2000, 4000, 10000];
  protected readonly statusOrder: RubyToastStatus[] = [
    'success',
    'warning',
    'info',
    'danger',
    'neutral',
  ];

  protected show(
    withAction = false,
    duration = 4000,
    placement: RubyToastPlacement = 'bottom-end',
  ): void {
    const pick = this.statusOrder[this.count++ % this.statusOrder.length];
    this.toaster.show({
      ...SAMPLES[pick],
      placement,
      duration,
      action: withAction
        ? {
            label: pick === 'danger' ? 'Retry' : 'Undo',
            run: () => {
              /* The example has no external action. */
            },
          }
        : undefined,
    });
  }

  protected promise(): void {
    const ok = this.wins++ % 3 !== 2;
    const task = new Promise<number>((resolve, reject) =>
      setTimeout(() => (ok ? resolve(3) : reject(new Error('Demo publish failed'))), 2200),
    );
    this.toaster
      .promise(
        task,
        {
          loading: 'Publishing',
          success: (n) => ({
            title: `Published in ${n} s`,
            action: {
              label: 'Open',
              run: () => {
                /* The example has no external action. */
              },
            },
          }),
          error: {
            title: 'Publish timed out',
            action: { label: 'Retry', run: () => this.promise() },
          },
        },
        { placement: 'bottom-end' },
      )
      .catch(() => {
        /* The toast already displays the rejection. */
      });
  }
}
