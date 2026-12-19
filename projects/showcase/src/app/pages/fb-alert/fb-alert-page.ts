import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyAlert, type RubyAlertVariant, type RubyStatus } from '@reazndev/ruby-ui/feedback';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-fb-alert-page',
  imports: [SC_KIT, RubyAlert, RubyButton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Inline alert"
      lede="A message inside content, in a recessed field with the status icon."
    >
      @for (v of variants; track v.variant) {
        <sc-section [title]="v.title">
          <div class="stack">
            @for (s of statuses; track s.status) {
              <ruby-alert
                [variant]="v.variant"
                [status]="s.status"
                [heading]="s.heading"
              >
                {{ s.text }}
                @if (v.variant === 'compact' && s.status === 'warning') {
                  <button
                    rubyButton
                    size="sm"
                    variant="ghost"
                    rubyAlertAction
                    >Review</button
                  >
                }
              </ruby-alert>
            }
          </div>
        </sc-section>
      }

      <sc-section
        title="Playground"
        [values]="{ variant: variant(), status: status() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'block')"
              aria-label="Variant"
          /></label>
          <label class="ctrl"
            >Status
            <ruby-select
              [options]="statusOptions"
              [value]="status()"
              (valueChange)="status.set($event ?? 'warning')"
              aria-label="Status"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <div class="live-box">
            <ruby-alert
              [variant]="variant()"
              [status]="status()"
              heading="Unsaved changes"
            >
              Leaving now discards edits made since the last publish.
              <button
                rubyButton
                size="sm"
                variant="ghost"
                rubyAlertAction
                >Review</button
              >
            </ruby-alert>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .stack {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      width: 100%;
    }
    .stack ruby-alert:not([data-variant='compact']) {
      width: 100%;
    }
    .live-box {
      width: 100%;
      max-width: 560px;
    }
  `,
})
export class FbAlertPage {
  protected readonly variant = signal<RubyAlertVariant>('block');
  protected readonly status = signal<RubyStatus>('warning');
  protected readonly variantOptions = pickOptions<RubyAlertVariant>(['block', 'compact']);
  protected readonly statusOptions = pickOptions<RubyStatus>([
    'info',
    'warning',
    'danger',
    'success',
    'neutral',
  ]);

  protected readonly variants: Array<{ variant: RubyAlertVariant; title: string }> = [
    { variant: 'block', title: 'Block' },
    { variant: 'compact', title: 'Compact' },
  ];
  protected readonly statuses: Array<{ status: RubyStatus; heading: string; text: string }> = [
    { status: 'info', heading: 'Read only', text: 'Ask an owner for edit access.' },
    { status: 'warning', heading: 'Unsaved changes', text: 'Leaving now discards them.' },
    { status: 'danger', heading: 'Key revoked', text: 'Requests with it now fail.' },
    { status: 'success', heading: 'Connected', text: 'GitHub syncs every push.' },
    { status: 'neutral', heading: 'Archived', text: 'No new events are recorded.' },
  ];
}
