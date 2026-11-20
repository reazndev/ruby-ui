import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCard, RuChip, RuScrollArea, RuScrollEdge } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-scroll-area-page',
  imports: [LAY_IMPORTS, RuScrollArea, RuCard, RuChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Scroll area" lede="The thumb shows while you scroll; edges fade where there is more.">
      <sc-versions>
        @for (v of versions; track v.edge) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-card class="demo box">
              <ru-scroll-area class="area" [edge]="v.edge">
                @for (r of rows; track r.n) {
                  <div class="r"><span>{{ r.title }}</span><span class="s">{{ r.n }}</span></div>
                }
              </ru-scroll-area>
            </ru-card>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Horizontal">
        <ru-scroll-area orientation="horizontal" class="h">
          <div class="chips">
            @for (r of rows; track r.n) {
              <ru-chip variant="sunken">{{ r.title }}</ru-chip>
            }
          </div>
        </ru-scroll-area>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .box { --card-pad: 6px; }
      .area { height: 236px; border-radius: 14px; }
      .r { display: flex; justify-content: space-between; align-items: center; height: 40px; padding: 0 12px; font-size: 14px; }
      .r + .r { border-top: 1px solid var(--row-line); }
      .h { width: min(100%, 520px); }
      .chips { display: flex; gap: 6px; padding: 4px 2px 14px; width: max-content; }
    `,
  ],
})
export class LayScrollAreaPage {
  protected readonly versions: { name: string; label: string; edge: RuScrollEdge }[] = [
    { name: 'Edge fade', label: 'default', edge: 'fade' },
    { name: 'Blur edge', label: 'edge=blur', edge: 'blur' },
    { name: 'Plain', label: 'edge=none', edge: 'none' },
  ];
  protected readonly rows = [
    'Inbox', 'Drafts', 'Sent', 'Archive', 'Spam', 'Design review', 'Roadmap', 'Billing', 'Changelog',
    'Releases', 'Incidents', 'On call', 'Hiring', 'Offsite', 'Docs', 'Research', 'Support', 'Legal',
  ].map((title, i) => ({ title, n: (i * 7 + 3) % 40 }));
}
