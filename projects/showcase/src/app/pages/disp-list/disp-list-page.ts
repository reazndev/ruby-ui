import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuList, RuListItem, RuListLook, ruInbox, ruStar, ruUser, ruUsers } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-list-page',
  imports: [LAY_IMPORTS, RuList, RuListItem],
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
    </sc-page>
  `,
  styles: [LAY_STYLES],
})
export class DispListPage {
  protected readonly looks: { look: RuListLook; label: string }[] = [
    { look: 'plain', label: 'Raised selection · default' },
    { look: 'tray', label: 'Tray rows' },
  ];
  protected readonly selected = signal([0, 1]);
  protected readonly nav = [
    { title: 'Inbox', icon: ruInbox, count: 12 },
    { title: 'My issues', icon: ruUser, count: 4 },
    { title: 'Starred', icon: ruStar, count: 7 },
    { title: 'Team', icon: ruUsers, count: 28 },
  ];

  protected select(version: number, row: number): void {
    this.selected.update((all) => all.map((r, i) => (i === version ? row : r)));
  }
}
