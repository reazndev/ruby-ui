import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAutoSkeleton, RuIconData, RuList, RuListItem, RuListLook, ruInbox, ruStar, ruUser, ruUsers } from '@reazndev/ruby-ui';
import { DISP_IMPORTS, DISP_STYLES, demoLoad } from '../disp-shared/disp';

interface Row {
  title: string;
  icon: RuIconData;
  count: number;
}

const NAV: Row[] = [
  { title: 'Inbox', icon: ruInbox, count: 12 },
  { title: 'My issues', icon: ruUser, count: 4 },
  { title: 'Starred', icon: ruStar, count: 7 },
  { title: 'Team', icon: ruUsers, count: 28 },
];

@Component({
  selector: 'sc-disp-list-page',
  imports: [DISP_IMPORTS, RuList, RuListItem, RuAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="List" lede="Rows with lead, title, meta and trail. The nearest row is hovered.">
      <sc-versions>
        @for (o of looks; track o.look; let v = $index) {
          <sc-version [name]="o.look" [label]="o.label">
            <ru-list class="demo" [look]="o.look">
              @for (n of nav; track n.title; let i = $index) {
                <button ruListItem [selected]="selected()[v] === i" (click)="select(v, i)">
                  <ru-icon ruLead [icon]="n.icon" />{{ n.title }}<span ruMeta>{{ n.count }}</span>
                </button>
              }
            </ru-list>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Settings">
        <div class="stack">
          <div class="controls">
            <label class="ctrl">
              <span>Look</span>
              <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'plain')" aria-label="Look">
                @for (o of looks; track o.look) {
                  <button [ruToggle]="o.look">{{ o.look }}</button>
                }
              </ru-segmented>
            </label>
            <ru-switch [checked]="load.loading()" (checkedChange)="load.loading.set($event)">Loading</ru-switch>
          </div>
          <ru-list class="demo" [look]="look()" [ruSkeleton]="load.loading()">
            @for (n of load.items(); track $index; let i = $index) {
              <button ruListItem [selected]="selected()[2] === i" (click)="select(2, i)">
                <ru-icon ruLead [icon]="n.icon" />{{ n.title }}<span ruMeta>{{ n.count }}</span>
              </button>
            }
          </ru-list>
        </div>
      </sc-section>

      <sc-section title="Long text and one row">
        <ru-list class="demo" look="tray">
          <button ruListItem selected>
            <ru-icon ruLead [icon]="nav[0].icon" />Quarterly planning notes for the design systems team<span ruMeta>128</span>
          </button>
        </ru-list>
      </sc-section>
    </sc-page>
  `,
  styles: [DISP_STYLES],
})
export class DispListPage {
  protected readonly looks: { look: RuListLook; label: string }[] = [
    { look: 'plain', label: 'Raised selection · default' },
    { look: 'tray', label: 'Tray rows' },
  ];
  protected readonly nav = NAV;
  protected readonly look = signal<RuListLook>('plain');
  protected readonly selected = signal([0, 1, 0]);
  protected readonly load = demoLoad(NAV, { title: 'Loading row', icon: ruInbox, count: 10 });

  protected select(list: number, row: number): void {
    this.selected.update((all) => all.map((r, i) => (i === list ? row : r)));
  }
}
