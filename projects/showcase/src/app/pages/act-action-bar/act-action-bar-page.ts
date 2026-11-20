import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuActionBar, RuButton, RuIconButton, RuToolbarItem, ruArchive, ruClock, ruCornerDownLeft, ruShare, ruTrash2 } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-action-bar-page',
  imports: [SC_KIT, RuActionBar, RuButton, RuIconButton, RuToolbarItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Action bar" lede="One label slides to the hot action.">
      <sc-section title="Move the pointer along the bar, or tab in and use the arrow keys">
        <ru-action-bar aria-label="Message actions">
          <button ruButton ruToolbarItem [icon]="reply">Reply</button>
          @for (a of actions; track a.label) {
            <button ruIconButton ruToolbarItem [icon]="a.icon" [aria-label]="a.label" [attr.aria-keyshortcuts]="a.key"></button>
          }
        </ru-action-bar>
      </sc-section>
    </sc-page>
  `,
  styles: `ru-action-bar { margin-top: 28px; }`,
})
export class ActActionBarPage {
  protected readonly reply = ruCornerDownLeft;
  protected readonly actions = [
    { icon: ruShare, label: 'Forward', key: 'F' },
    { icon: ruArchive, label: 'Archive', key: 'E' },
    { icon: ruClock, label: 'Snooze', key: 'H' },
    { icon: ruTrash2, label: 'Delete', key: '#' },
  ];
}
