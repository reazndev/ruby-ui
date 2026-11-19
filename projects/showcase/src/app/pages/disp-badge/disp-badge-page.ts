import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuBadge, RuBadgeVariant, RuTone, ruBell, ruMinus, ruPlus } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-badge-page',
  imports: [LAY_IMPORTS, RuBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Badge" lede="A count or a status. Counts roll.">
      <div class="controls">
        <button ruIconButton round variant="secondary" [icon]="ruMinus" aria-label="Fewer" (click)="count.set(count() > 0 ? count() - 1 : 0)"></button>
        <button ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="More" (click)="count.set(count() + 1)"></button>
        <button ruButton (click)="count.set(count() + 40)">+40</button>
      </div>

      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="grid">
              @for (t of tones; track t.tone) {
                <ru-badge [tone]="t.tone" [variant]="v.variant" [count]="v.variant === 'dot' ? undefined : count()">
                  {{ v.variant === 'dot' ? t.label : '' }}
                </ru-badge>
              }
              <span class="bell"><ru-icon [icon]="ruBell" /><ru-badge class="on-icon" tone="accent" [variant]="v.variant === 'dot' ? 'solid' : v.variant" [count]="count()" /></span>
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .grid { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; max-width: 260px; }
      .bell { position: relative; display: inline-grid; place-items: center; width: 36px; height: 36px; font-size: 20px; color: var(--fg-2); }
      .on-icon { position: absolute; top: -2px; left: 18px; }
    `,
  ],
})
export class DispBadgePage {
  protected readonly count = signal(8);
  protected readonly versions: { name: string; label: string; variant: RuBadgeVariant }[] = [
    { name: 'A', label: 'Soft tint', variant: 'soft' },
    { name: 'B', label: 'Raised solid', variant: 'solid' },
    { name: 'C', label: 'Status dot', variant: 'dot' },
  ];
  protected readonly tones: { tone: RuTone; label: string }[] = [
    { tone: 'neutral', label: 'Draft' },
    { tone: 'accent', label: 'New' },
    { tone: 'success', label: 'Live' },
    { tone: 'warning', label: 'Building' },
    { tone: 'info', label: 'Queued' },
    { tone: 'danger', label: 'Failed' },
  ];
  protected readonly ruBell = ruBell;
  protected readonly ruMinus = ruMinus;
  protected readonly ruPlus = ruPlus;
}
