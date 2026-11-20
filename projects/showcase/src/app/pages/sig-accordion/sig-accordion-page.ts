import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  RuIconData,
  RuSplitAccordion,
  RuSplitAccordionItem,
  RuSplitLook,
  ruBell,
  ruCalendar,
  ruCreditCard,
  ruDatabase,
  ruLock,
  ruUsers,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

interface Row {
  value: string;
  title: string;
  icon: RuIconData;
  body: string;
}

const ROWS: Row[] = [
  { value: 'schedule', title: 'Schedule', icon: ruCalendar, body: 'Timelines, reminders and conflict checks.' },
  { value: 'payments', title: 'Payments', icon: ruCreditCard, body: 'Cards, invoices and refunds in one place.' },
  { value: 'alerts', title: 'Alerts', icon: ruBell, body: 'Choose what pings you and when.' },
  { value: 'storage', title: 'Storage', icon: ruDatabase, body: '18 GB of 50 GB used.' },
  { value: 'team', title: 'Team', icon: ruUsers, body: 'Invite people and set their roles.' },
];

@Component({
  selector: 'sc-sig-accordion-page',
  imports: [SC_KIT, RuSplitAccordion, RuSplitAccordionItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Split accordion" lede="One spring opens an item, splits the stack and rounds every corner it touches.">
      <sc-versions>
        @for (v of versions; track v.look) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-split-accordion class="demo" [look]="v.look" [value]="v.open">
              @for (row of rows; track row.value) {
                <ru-split-accordion-item [value]="row.value" [title]="row.title" [icon]="row.icon">{{ row.body }}</ru-split-accordion-item>
              }
            </ru-split-accordion>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Several open">
        <ru-split-accordion class="demo" type="multiple" [value]="['payments', 'alerts']">
          @for (row of rows; track row.value) {
            <ru-split-accordion-item [value]="row.value" [title]="row.title" [icon]="row.icon">{{ row.body }}</ru-split-accordion-item>
          }
          <ru-split-accordion-item value="vault" title="Vault" [icon]="lock" disabled>Locked by your admin.</ru-split-accordion-item>
        </ru-split-accordion>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { align-self: flex-start; width: min(100%, 340px); }
  `,
})
export class SigAccordionPage {
  protected readonly rows = ROWS;
  protected readonly lock = ruLock;
  protected readonly versions: { name: string; label: string; look: RuSplitLook; open: string }[] = [
    { name: 'Split stack', label: 'look=stack, default', look: 'stack', open: 'payments' },
    { name: 'Raised tray', label: 'look=tray', look: 'tray', open: 'alerts' },
    { name: 'Compact morph', label: 'look=compact', look: 'compact', open: 'schedule' },
  ];
}
