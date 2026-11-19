import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAvatar, RuCard, RuList, RuListItem, RuWell, ruCircle, ruCircleCheck, ruInbox, ruStar, ruTimer, ruUser, ruUsers } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-list-page',
  imports: [LAY_IMPORTS, RuList, RuListItem, RuWell, RuCard, RuAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="List" lede="Rows with lead, title, meta and trail. The nearest row is hovered.">
      <sc-versions>
        <sc-version name="A" label="Raised selection">
          <ru-list class="demo">
            @for (n of nav; track n.title; let i = $index) {
              <button ruListItem [selected]="navSel() === i" (click)="navSel.set(i)">
                <ru-icon ruLead [icon]="n.icon" />{{ n.title }}<span ruMeta>{{ n.count }}</span>
              </button>
            }
          </ru-list>
        </sc-version>

        <sc-version name="B" label="Tray rows">
          <div ruWell class="demo tray">
            <ru-list>
              @for (n of nav; track n.title; let i = $index) {
                <button ruListItem [selected]="traySel() === i" (click)="traySel.set(i)">
                  <ru-icon ruLead [icon]="n.icon" />{{ n.title }}<span ruMeta>{{ n.count }}</span>
                </button>
              }
            </ru-list>
          </div>
        </sc-version>

        <sc-version name="C" label="Issue rows">
          <ru-card class="demo issues">
            <ru-list>
              @for (it of issues; track it.id; let i = $index) {
                <button ruListItem [selected]="issueSel() === i" (click)="issueSel.set(i)">
                  <ru-icon ruLead [icon]="it.icon" [class]="it.state" />{{ it.title }}
                  <span ruMeta>{{ it.id }}</span>
                  <ru-avatar ruTrail [name]="it.who" [size]="20" />
                </button>
              }
            </ru-list>
          </ru-card>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .tray { padding: 4px; }
      .tray ru-list { --row-r: 14px; }
      .issues { --card-pad: 6px; }
      .done { color: var(--success-fg); }
      .doing { color: var(--warning-fg); }
    `,
  ],
})
export class DispListPage {
  protected readonly navSel = signal(0);
  protected readonly traySel = signal(1);
  protected readonly issueSel = signal(1);
  protected readonly nav = [
    { title: 'Inbox', icon: ruInbox, count: 12 },
    { title: 'My issues', icon: ruUser, count: 4 },
    { title: 'Starred', icon: ruStar, count: 7 },
    { title: 'Team', icon: ruUsers, count: 28 },
  ];
  protected readonly issues = [
    { id: 'RUB-41', title: 'Notch gap drifts on resize', icon: ruCircleCheck, state: 'done', who: 'Ada Lovelace' },
    { id: 'RUB-42', title: 'Accordion spring overshoot', icon: ruTimer, state: 'doing', who: 'Linus Park' },
    { id: 'RUB-43', title: 'Avatar ring cut-outs', icon: ruCircle, state: '', who: 'Mia Chen' },
    { id: 'RUB-44', title: 'Scroll fade on Safari', icon: ruCircle, state: '', who: 'Noor Haddad' },
  ];
}
