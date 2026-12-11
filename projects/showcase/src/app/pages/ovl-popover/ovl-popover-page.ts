import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuButton, RuIconButton, RuPopover, RuPopoverTrigger, ruCopy, ruLink, ruSettings, ruShare, ruUserPlus } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { OVL_STYLES } from '../ovl-shared/ovl-shared';

@Component({
  selector: 'sc-ovl-popover-page',
  imports: [SC_KIT, RuButton, RuIconButton, RuPopover, RuPopoverTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Popover" lede="A floating +1 panel that springs out of its trigger.">
      <sc-section title="Popover">
        <div class="row">
          <button ruButton [icon]="share" [ruPopoverTrigger]="sharePanel">Share</button>
          <button ruIconButton variant="secondary" [icon]="settings" aria-label="Invite settings" [ruPopoverTrigger]="invitePanel"></button>
          <button ruButton disabled [icon]="invite" [ruPopoverTrigger]="invitePanel">Invite</button>
        </div>
      </sc-section>

      <sc-section title="Placements">
        <div class="row">
          @for (side of sides; track side) {
            <button ruButton variant="ghost" [ruPopoverTrigger]="sidePanel" [ruPopoverTriggerPlacement]="side">{{ side }}</button>
          }
        </div>
      </sc-section>
    </sc-page>

    <ng-template #sharePanel>
      <ru-popover>
        <div class="stack">
          <div>
            <p class="title">Share project</p>
            <p class="muted">Anyone with the link can view.</p>
          </div>
          <div class="row link">
            <span class="url">ruby.design/p/aurora</span>
            <button ruIconButton [icon]="copy" aria-label="Copy link" variant="secondary"></button>
          </div>
        </div>
      </ru-popover>
    </ng-template>
    <ng-template #invitePanel>
      <ru-popover>
        <div class="stack">
          <p class="title">Invite people</p>
          <p class="muted">They join as editors.</p>
          <button ruButton variant="primary" [icon]="link">Copy invite link</button>
        </div>
      </ru-popover>
    </ng-template>
    <ng-template #sidePanel>
      <ru-popover><p class="muted">Grows out of its trigger.</p></ru-popover>
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .link { justify-content: space-between; flex-wrap: nowrap; padding: 4px 4px 4px 12px; border-radius: 999px; box-shadow: inset 0 0 0 1px var(--row-line); }
    .url { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; color: var(--fg-2); }
  `,
})
export class OvlPopoverPage {
  protected readonly sides = ['top', 'right', 'bottom', 'left'] as const;
  protected readonly share = ruShare;
  protected readonly settings = ruSettings;
  protected readonly invite = ruUserPlus;
  protected readonly copy = ruCopy;
  protected readonly link = ruLink;
}
