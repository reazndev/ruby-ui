import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuActionBar,
  RuButton,
  RuIconButton,
  RuSwitch,
  RuToolbarItem,
  ruArchive,
  ruClock,
  ruCornerDownLeft,
  ruShare,
  ruTrash2,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-action-bar-page',
  imports: [SC_KIT, RuActionBar, RuButton, RuIconButton, RuToolbarItem, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Action bar" lede="One tooltip slides to the hot action with nearest-item hover and arrow-key focus.">
      <sc-section title="Hover across items or use the arrow keys">
        <div class="col">
          <ru-action-bar aria-label="Message actions">
            @if (withReply()) {
              <button ruButton ruToolbarItem [icon]="reply">Reply</button>
            }
            @for (a of actions; track a.label) {
              <button
                ruIconButton
                ruToolbarItem
                [icon]="a.icon"
                [aria-label]="a.label"
                [attr.aria-keyshortcuts]="showKeys() ? a.key : null"
              ></button>
            }
          </ru-action-bar>
          <div class="controls">
            <ru-switch [(checked)]="showKeys">Shortcut hints</ru-switch>
            <ru-switch [(checked)]="withReply">Primary action</ru-switch>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .col { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
    ru-action-bar { margin-top: 28px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
  `,
})
export class ActActionBarPage {
  protected readonly reply = ruCornerDownLeft;
  protected readonly actions = [
    { icon: ruShare, label: 'Forward', key: 'F' },
    { icon: ruArchive, label: 'Archive', key: 'E' },
    { icon: ruClock, label: 'Snooze', key: 'H' },
    { icon: ruTrash2, label: 'Delete', key: '#' },
  ];
  protected readonly showKeys = signal(true);
  protected readonly withReply = signal(true);
}
