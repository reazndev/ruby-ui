import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuActionBar, RuActionBarMode, RuButton, RuIconButton, RuToolbarItem, ruArchive, ruClock, ruCornerDownLeft, ruShare, ruTrash2 } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-action-bar-page',
  imports: [SC_KIT, RuActionBar, RuButton, RuIconButton, RuToolbarItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Action bar" lede="One label slides to the hot action.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-action-bar [mode]="v.mode" aria-label="Message actions">
              <button ruButton ruToolbarItem [icon]="reply">Reply</button>
              @for (a of actions; track a.label) {
                <button ruIconButton ruToolbarItem [icon]="a.icon" [aria-label]="a.label" [attr.aria-keyshortcuts]="a.key"></button>
              }
            </ru-action-bar>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `sc-version { --stage-pad: 0; } ru-action-bar { margin-top: 28px; }`,
})
export class ActActionBarPage {
  protected readonly versions: { name: string; label: string; mode: RuActionBarMode }[] = [
    { name: 'A', label: 'Sliding tooltip', mode: 'tip' },
    { name: 'B', label: 'Sliding pill', mode: 'pill' },
    { name: 'C', label: 'Inline label', mode: 'label' },
  ];
  protected readonly reply = ruCornerDownLeft;
  protected readonly actions = [
    { icon: ruShare, label: 'Forward', key: 'F' },
    { icon: ruArchive, label: 'Archive', key: 'E' },
    { icon: ruClock, label: 'Snooze', key: 'H' },
    { icon: ruTrash2, label: 'Delete', key: '#' },
  ];
}
