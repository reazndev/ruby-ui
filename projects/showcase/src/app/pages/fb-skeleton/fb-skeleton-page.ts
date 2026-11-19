import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuButton, RuShape, RuLayer, RuSkeleton, RuSkeletonOf, RuSkeletonVariant } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-skeleton-page',
  imports: [SC_KIT, RuSkeleton, RuSkeletonOf, RuButton, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Skeleton" lede="Placeholders with the corners of what replaces them. Still at Instant.">
      <sc-versions>
        @for (v of blocks; track v.variant) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="card" ruShape ruLayer="1">
              <div class="head">
                <ru-skeleton shape="circle" [variant]="v.variant" />
                <div class="lines">
                  <ru-skeleton [variant]="v.variant" style="width: 55%" />
                  <ru-skeleton [variant]="v.variant" style="width: 80%; height: 10px" />
                </div>
              </div>
              <ru-skeleton shape="card" [variant]="v.variant" style="height: 88px; border-radius: min(var(--r-card), 14px)" />
              <ru-skeleton shape="pill" [variant]="v.variant" />
            </div>
          </sc-version>
        }
        <sc-version name="C" label="In place">
          <div class="card" ruShape ruLayer="1">
            <div class="head">
              <span class="avatar" [ruSkeleton]="loading()">MR</span>
              <div class="lines">
                <b [ruSkeleton]="loading()">Mara Ruiz</b>
                <small [ruSkeleton]="loading()">Design engineer, Ruby Labs</small>
              </div>
            </div>
            <p [ruSkeleton]="loading()">Ships the shape engine and keeps the motion rules honest.</p>
            <button ruButton size="sm" variant="primary" [ruSkeleton]="loading()">Follow</button>
          </div>
          <button ruButton size="sm" variant="ghost" (click)="loading.set(!loading())">{{ loading() ? 'Load' : 'Reset' }}</button>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .card {
      display: flex; flex-direction: column; align-items: flex-start; gap: 14px;
      width: 100%; max-width: 320px; padding: 16px; border-radius: var(--r-card);
    }
    .head { display: flex; align-items: center; gap: 12px; width: 100%; }
    .lines { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; flex: 1; min-width: 0; }
    .lines ru-skeleton { align-self: stretch; }
    .avatar {
      display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 50%;
      background: var(--ruby-700); color: var(--pri-fg); font-size: 13px; font-weight: 650;
    }
    b { font-size: 14px; }
    small { font-size: 12px; color: var(--fg-2); }
    p { margin: 0; font-size: 13px; color: var(--fg-2); line-height: 1.45; }
  `,
})
export class FbSkeletonPage {
  protected readonly loading = signal(true);
  protected readonly blocks: { name: string; label: string; variant: RuSkeletonVariant }[] = [
    { name: 'A', label: 'Light sweep', variant: 'sweep' },
    { name: 'B', label: 'Soft pulse', variant: 'pulse' },
  ];
}
