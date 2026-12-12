import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RubyActionBar,
  RubyButton,
  RubyIconButton,
  RubySwitch,
  RubyToolbarItem,
  rubyArchive,
  rubyClock,
  rubyCornerDownLeft,
  rubyShare,
  rubyTrash2,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-action-bar-page',
  imports: [SC_KIT, RubyActionBar, RubyButton, RubyIconButton, RubyToolbarItem, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Action bar" lede="One tooltip slides to the hot action with nearest-item hover and arrow-key focus.">
      <sc-section title="Hover across items or use the arrow keys">
        <div class="controls">
          <ruby-switch [(checked)]="showKeys">Shortcut hints</ruby-switch>
          <ruby-switch [(checked)]="withReply">Primary action</ruby-switch>
        </div>
        <div class="col">
          <ruby-action-bar aria-label="Message actions">
            @if (withReply()) {
              <button rubyButton rubyToolbarItem [icon]="reply">Reply</button>
            }
            @for (a of actions; track a.label) {
              <button
                rubyIconButton
                rubyToolbarItem
                [icon]="a.icon"
                [aria-label]="a.label"
                [attr.aria-keyshortcuts]="showKeys() ? a.key : null"
              ></button>
            }
          </ruby-action-bar>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .col { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
    ruby-action-bar { margin-top: 28px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
  `,
})
export class ActActionBarPage {
  protected readonly reply = rubyCornerDownLeft;
  protected readonly actions = [
    { icon: rubyShare, label: 'Forward', key: 'F' },
    { icon: rubyArchive, label: 'Archive', key: 'E' },
    { icon: rubyClock, label: 'Snooze', key: 'H' },
    { icon: rubyTrash2, label: 'Delete', key: '#' },
  ];
  protected readonly showKeys = signal(true);
  protected readonly withReply = signal(true);
}
