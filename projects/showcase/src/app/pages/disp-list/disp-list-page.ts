import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyList, RubyListItem, RubyListLook } from '@reazndev/ruby-ui/display';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { RubyIconData, rubyInbox, rubyStar, rubyUser, rubyUsers } from '@reazndev/ruby-ui/icons';
import { DISP_IMPORTS, DISP_STYLES, demoLoad } from '../disp-shared/disp';

interface Row {
  title: string;
  icon: RubyIconData;
  count: number;
}

const NAV: Row[] = [
  { title: 'Inbox', icon: rubyInbox, count: 12 },
  { title: 'My issues', icon: rubyUser, count: 4 },
  { title: 'Starred', icon: rubyStar, count: 7 },
  { title: 'Team', icon: rubyUsers, count: 28 },
];

@Component({
  selector: 'sc-disp-list-page',
  imports: [DISP_IMPORTS, RubyList, RubyListItem, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="List" lede="Rows with lead, title, meta and trail. The nearest row is hovered.">
      <sc-versions>
        @for (o of looks; track o.look; let v = $index) {
          <sc-version [name]="o.look" [label]="o.label">
            <ruby-list class="demo" [look]="o.look">
              @for (n of nav; track n.title; let i = $index) {
                <button rubyListItem [selected]="selected()[v] === i" (click)="select(v, i)">
                  <ruby-icon rubyLead [icon]="n.icon" />{{ n.title }}<span rubyMeta>{{ n.count }}</span>
                </button>
              }
            </ruby-list>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Settings">
        <div class="controls">
          <label class="ctrl">
            <span>Look</span>
            <ruby-segmented [value]="look()" (valueChange)="look.set($event ?? 'plain')" aria-label="Look">
              @for (o of looks; track o.look) {
                <button [rubyToggle]="o.look">{{ o.look }}</button>
              }
            </ruby-segmented>
          </label>
          <ruby-switch [checked]="load.loading()" (checkedChange)="load.loading.set($event)">Loading</ruby-switch>
        </div>
        <div class="stack">
          <ruby-list class="demo" [look]="look()" [rubySkeleton]="load.loading()">
            @for (n of load.items(); track $index; let i = $index) {
              <button rubyListItem [selected]="selected()[2] === i" (click)="select(2, i)">
                <ruby-icon rubyLead [icon]="n.icon" />{{ n.title }}<span rubyMeta>{{ n.count }}</span>
              </button>
            }
          </ruby-list>
        </div>
      </sc-section>

      <sc-section title="Long text and one row">
        <ruby-list class="demo" look="tray">
          <button rubyListItem selected>
            <ruby-icon rubyLead [icon]="nav[0].icon" />Quarterly planning notes for the design systems team<span rubyMeta>128</span>
          </button>
        </ruby-list>
      </sc-section>
    </sc-page>
  `,
  styles: [DISP_STYLES],
})
export class DispListPage {
  protected readonly looks: { look: RubyListLook; label: string }[] = [
    { look: 'plain', label: 'Sunken selection · default' },
    { look: 'tray', label: 'Tray rows' },
  ];
  protected readonly nav = NAV;
  protected readonly look = signal<RubyListLook>('plain');
  protected readonly selected = signal([0, 1, 0]);
  protected readonly load = demoLoad(NAV, { title: 'Loading row', icon: rubyInbox, count: 10 });

  protected select(list: number, row: number): void {
    this.selected.update((all) => all.map((r, i) => (i === list ? row : r)));
  }
}
