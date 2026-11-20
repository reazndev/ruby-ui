import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  RuButton,
  RuDialogTrigger,
  RuDrawer,
  RuIconButton,
  RuPopover,
  RuPopoverTrigger,
  ruCopy,
  ruLink,
  ruSettings,
  ruShare,
  ruUserPlus,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { OVL_STYLES, narrowViewport } from '../ovl-shared/ovl-shared';

@Component({
  selector: 'sc-ovl-popover-page',
  imports: [SC_KIT, NgTemplateOutlet, RuButton, RuIconButton, RuPopover, RuPopoverTrigger, RuDialogTrigger, RuDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Popover" lede="A floating +2 panel that grows from its trigger.">
      <sc-versions>
        <sc-version name="A" label="Spring scale">
          <button ruButton [icon]="share" [ruPopoverTrigger]="sharePanel">Share</button>
        </sc-version>
        <sc-version name="B" label="Bump arrow">
          <div class="row">
            <button ruIconButton variant="secondary" [icon]="settings" aria-label="Settings" [ruPopoverTrigger]="arrowPanel"></button>
            <button ruButton [icon]="invite" [ruPopoverTrigger]="arrowPanel" ruPopoverTriggerPlacement="right">Invite</button>
          </div>
        </sc-version>
        <sc-version name="C" label="Drawer on mobile">
          @if (narrow()) {
            <button ruButton [icon]="share" [ruDialogTrigger]="shareSheet">Share</button>
          } @else {
            <button ruButton [icon]="share" [ruPopoverTrigger]="sharePanel" ruPopoverTriggerPlacement="top">Share</button>
          }
        </sc-version>
      </sc-versions>

      <sc-section title="Arrow sides">
        @for (side of sides; track side) {
          <button ruButton variant="ghost" [ruPopoverTrigger]="sidePanel" [ruPopoverTriggerPlacement]="side">{{ side }}</button>
        }
      </sc-section>
    </sc-page>

    <ng-template #shareBody>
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
    </ng-template>

    <ng-template #sharePanel>
      <ru-popover><ng-container [ngTemplateOutlet]="shareBody" /></ru-popover>
    </ng-template>
    <ng-template #shareSheet>
      <ru-drawer label="Share"><ng-container [ngTemplateOutlet]="shareBody" /></ru-drawer>
    </ng-template>
    <ng-template #arrowPanel>
      <ru-popover arrow>
        <div class="stack">
          <p class="title">Invite people</p>
          <p class="muted">They join as editors.</p>
          <button ruButton variant="primary" [icon]="link">Copy invite link</button>
        </div>
      </ru-popover>
    </ng-template>
    <ng-template #sidePanel>
      <ru-popover arrow><p class="muted">Points at its trigger.</p></ru-popover>
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .link { justify-content: space-between; flex-wrap: nowrap; padding: 4px 4px 4px 12px; border-radius: 999px; box-shadow: inset 0 0 0 1px var(--row-line); }
    .url { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; color: var(--fg-2); }
  `,
})
export class OvlPopoverPage {
  protected readonly narrow = narrowViewport();
  protected readonly sides = ['top', 'right', 'bottom', 'left'] as const;
  protected readonly share = ruShare;
  protected readonly settings = ruSettings;
  protected readonly invite = ruUserPlus;
  protected readonly copy = ruCopy;
  protected readonly link = ruLink;
}
