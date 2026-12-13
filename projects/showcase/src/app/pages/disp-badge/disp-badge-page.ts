import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyBadge, RubyTone } from '@reazndev/ruby-ui/display';
import { rubyBell, rubyMinus, rubyPlus } from '@reazndev/ruby-ui/icons';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-badge-page',
  imports: [LAY_IMPORTS, RubyBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Badge" lede="A raised pill for a count or a status. Counts roll.">
      <div class="controls">
        <button rubyIconButton round variant="secondary" [icon]="rubyMinus" aria-label="Fewer" (click)="count.set(count() > 0 ? count() - 1 : 0)"></button>
        <button rubyIconButton round variant="secondary" [icon]="rubyPlus" aria-label="More" (click)="count.set(count() + 1)"></button>
        <button rubyButton (click)="count.set(count() + 40)">+40</button>
      </div>

      <sc-section title="Counts">
        @for (t of tones; track t.tone) {
          <ruby-badge [tone]="t.tone" [count]="count()" />
        }
      </sc-section>

      <sc-section title="Status">
        @for (t of tones; track t.tone) {
          <ruby-badge [tone]="t.tone">{{ t.label }}</ruby-badge>
        }
      </sc-section>

      <sc-section title="On an icon">
        <span class="bell"><ruby-icon [icon]="rubyBell" /><ruby-badge class="on-icon" tone="accent" [count]="count()" /></span>
        <span class="bell"><ruby-icon [icon]="rubyBell" /><ruby-badge class="on-icon" tone="accent" [count]="count() + 120" /></span>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .bell { position: relative; display: inline-grid; place-items: center; width: 36px; height: 36px; font-size: 20px; color: var(--fg-2); }
      .on-icon { position: absolute; top: -2px; left: 18px; }
    `,
  ],
})
export class DispBadgePage {
  protected readonly count = signal(8);
  protected readonly tones: { tone: RubyTone; label: string }[] = [
    { tone: 'neutral', label: 'Draft' },
    { tone: 'accent', label: 'New' },
    { tone: 'success', label: 'Live' },
    { tone: 'warning', label: 'Building' },
    { tone: 'info', label: 'Queued' },
    { tone: 'danger', label: 'Failed' },
  ];
  protected readonly rubyBell = rubyBell;
  protected readonly rubyMinus = rubyMinus;
  protected readonly rubyPlus = rubyPlus;
}
