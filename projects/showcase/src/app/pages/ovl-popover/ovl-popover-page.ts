import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { rubyCopy, rubyLink, rubySettings, rubyShare, rubyUserPlus } from '@reazndev/ruby-ui/icons';
import { RubyPopover, RubyPopoverTrigger } from '@reazndev/ruby-ui/overlays';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { OVL_STYLES } from '@showcase/pages/ovl-shared/ovl-shared';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-ovl-popover-page',
  imports: [
    SC_KIT,
    RubyButton,
    RubyIconButton,
    RubyPopover,
    RubyPopoverTrigger,
    RubySelect,
    RubySwitch,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Popover"
      lede="The panel opens from its trigger."
    >
      <sc-section title="Popover">
        <div class="row">
          <button
            rubyButton
            [icon]="share"
            [rubyPopoverTrigger]="sharePanel"
            >Share</button
          >
          <button
            rubyIconButton
            variant="secondary"
            [icon]="settings"
            aria-label="Invite settings"
            [rubyPopoverTrigger]="invitePanel"
          ></button>
          <button
            rubyButton
            disabled
            [icon]="invite"
            [rubyPopoverTrigger]="invitePanel"
            >Invite</button
          >
        </div>
      </sc-section>

      <sc-section title="Placements">
        <ng-container *rubyLazy>
          <div class="row">
            @for (side of sides; track side) {
              <button
                rubyButton
                variant="ghost"
                [rubyPopoverTrigger]="sidePanel"
                [rubyPopoverTriggerPlacement]="side"
                >{{ side }}</button
              >
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ placement: placement(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Placement
            <ruby-select
              [options]="placementOptions"
              [value]="placement()"
              (valueChange)="placement.set($event ?? 'bottom')"
              aria-label="Placement"
          /></label>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <button
            rubyButton
            [rubyPopoverTrigger]="playPanel"
            [rubyPopoverTriggerPlacement]="placement()"
            [rubyPopoverTriggerDisabled]="disabled()"
            >Share</button
          >
          <ng-template #playPanel>
            <ruby-popover>
              <div class="stack">
                <p class="title">Share project</p>
                <p class="muted">Anyone with the link can view.</p>
              </div>
            </ruby-popover>
          </ng-template>
        </ng-container>
      </sc-section>
    </sc-page>

    <ng-template #sharePanel>
      <ruby-popover>
        <div class="stack">
          <div>
            <p class="title">Share project</p>
            <p class="muted">Anyone with the link can view.</p>
          </div>
          <div class="row link">
            <span class="url">ruby.design/p/pesto</span>
            <button
              rubyIconButton
              [icon]="copy"
              aria-label="Copy link"
              variant="secondary"
            ></button>
          </div>
        </div>
      </ruby-popover>
    </ng-template>
    <ng-template #invitePanel>
      <ruby-popover>
        <div class="stack">
          <p class="title">Invite people</p>
          <p class="muted">They join as editors.</p>
          <button
            rubyButton
            variant="primary"
            [icon]="link"
            >Copy invite link</button
          >
        </div>
      </ruby-popover>
    </ng-template>
    <ng-template #sidePanel>
      <ruby-popover><p class="muted">Grows out of its trigger.</p></ruby-popover>
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .link {
      justify-content: space-between;
      flex-wrap: nowrap;
      padding: 4px 4px 4px 12px;
      border-radius: 999px;
      box-shadow: inset 0 0 0 1px var(--row-line);
    }
    .url {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 13px;
      color: var(--fg-2);
    }
  `,
})
export class OvlPopoverPage {
  protected readonly sides = ['top', 'right', 'bottom', 'left'] as const;
  protected readonly placement = signal<(typeof this.sides)[number]>('bottom');
  protected readonly disabled = signal(false);
  protected readonly placementOptions = pickOptions(['top', 'right', 'bottom', 'left'] as const);
  protected readonly share = rubyShare;
  protected readonly settings = rubySettings;
  protected readonly invite = rubyUserPlus;
  protected readonly copy = rubyCopy;
  protected readonly link = rubyLink;
}
