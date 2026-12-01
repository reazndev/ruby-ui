import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RU_ACCORDION,
  RuAccordionLook,
  RuIconData,
  ruBell,
  ruCalendar,
  ruCreditCard,
  ruDatabase,
  ruLock,
  ruUsers,
} from '@reazndev/ruby-ui';
import { DISP_IMPORTS, DISP_STYLES } from '../disp-shared/disp';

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
  selector: 'sc-disp-accordion-page',
  imports: [DISP_IMPORTS, RU_ACCORDION],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Accordion" lede="One spring opens an item, splits the stack and rounds every corner it touches.">
      <sc-versions>
        @for (v of looks; track v.look) {
          <sc-version [name]="v.look" [label]="v.label">
            <ru-accordion class="demo" [look]="v.look" [value]="v.open">
              @for (row of rows; track row.value) {
                <ru-accordion-item [value]="row.value" [title]="row.title" [icon]="row.icon">{{ row.body }}</ru-accordion-item>
              }
            </ru-accordion>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Settings">
        <div class="stack">
          <div class="controls">
            <label class="ctrl">
              <span>Look</span>
              <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'stack')" aria-label="Look">
                @for (v of looks; track v.look) {
                  <button [ruToggle]="v.look">{{ v.look }}</button>
                }
              </ru-segmented>
            </label>
            <label class="ctrl">
              <span>Type</span>
              <ru-segmented [value]="type()" (valueChange)="type.set($event ?? 'single')" aria-label="Type">
                <button ruToggle="single">single</button>
                <button ruToggle="multiple">multiple</button>
              </ru-segmented>
            </label>
            <ru-switch [checked]="icons()" (checkedChange)="icons.set($event)">Icons</ru-switch>
            <ru-switch [checked]="disabled()" (checkedChange)="disabled.set($event)">Disabled</ru-switch>
          </div>
          @for (t of [type()]; track 'run:' + t) {
            <ru-accordion class="demo" [look]="look()" [type]="t" [disabled]="disabled()">
              @for (row of rows; track row.value) {
                <ru-accordion-item [value]="row.value" [title]="row.title" [icon]="icons() ? row.icon : undefined">{{ row.body }}</ru-accordion-item>
              }
              <ru-accordion-item value="vault" title="Vault" [icon]="icons() ? lock : undefined" disabled>Locked by your admin.</ru-accordion-item>
            </ru-accordion>
          }
        </div>
      </sc-section>

      <sc-section title="Several open">
        <ru-accordion class="demo" type="multiple" [value]="['payments', 'alerts']">
          @for (row of rows; track row.value) {
            <ru-accordion-item [value]="row.value" [title]="row.title" [icon]="row.icon">{{ row.body }}</ru-accordion-item>
          }
        </ru-accordion>
      </sc-section>

      <sc-section title="Long text and one item">
        <ru-accordion class="demo" value="long">
          <ru-accordion-item value="long" title="What happens to my projects when the subscription of the workspace ends?">
            Projects stay readable for ninety days. Exports keep working, new deploys stop, and every member keeps their
            history. Renew any time within those ninety days and nothing is lost.
          </ru-accordion-item>
        </ru-accordion>
      </sc-section>
    </sc-page>
  `,
  styles: [DISP_STYLES],
})
export class DispAccordionPage {
  protected readonly rows = ROWS;
  protected readonly lock = ruLock;
  protected readonly looks: { look: RuAccordionLook; label: string; open: string }[] = [
    { look: 'stack', label: 'Split stack · default', open: 'payments' },
    { look: 'tray', label: 'Raised tray', open: 'alerts' },
    { look: 'compact', label: 'Compact morph', open: 'schedule' },
  ];
  protected readonly look = signal<RuAccordionLook>('stack');
  protected readonly type = signal<'single' | 'multiple'>('single');
  protected readonly icons = signal(true);
  protected readonly disabled = signal(false);
}
