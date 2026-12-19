import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { rubyCalendar, rubyExternalLink, RubyIcon } from '@reazndev/ruby-ui/icons';
import { RubyHoverCard, RubyHoverCardTrigger } from '@reazndev/ruby-ui/overlays';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { REVIEWER } from '@showcase/pages/demo-people';
import { OVL_STYLES } from '@showcase/pages/ovl-shared/ovl-shared';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-ovl-hover-card-page',
  imports: [SC_KIT, RubyHoverCard, RubyHoverCardTrigger, RubyIcon, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Hover card"
      lede="A preview that grows from a link or avatar while the pointer rests on it."
    >
      <sc-versions>
        <sc-version
          name="Arrow"
          label="arrow, default"
        >
          <p class="line"
            >Reviewed by
            <a
              href="#"
              class="mention"
              (click)="$event.preventDefault()"
              [rubyHoverCardTrigger]="profile"
              >&#64;{{ reviewer.id }}</a
            >
            today.</p
          >
        </sc-version>
        <sc-version
          name="Plain"
          label='[arrow]="false"'
        >
          <p class="line"
            >Read the
            <a
              href="#"
              class="mention"
              (click)="$event.preventDefault()"
              [rubyHoverCardTrigger]="preview"
              >motion notes</a
            >.</p
          >
        </sc-version>
      </sc-versions>

      <sc-section title="Placements">
        <ng-container *rubyLazy>
          <div class="row">
            @for (side of sides; track side) {
              <button
                class="avatar"
                [attr.aria-label]="reviewer.name + ', ' + side"
                [rubyHoverCardTrigger]="profile"
                [rubyHoverCardTriggerPlacement]="side"
                >{{ reviewer.initials }}</button
              >
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ placement: placement(), arrow: arrow() }"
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
          <ruby-switch [(checked)]="arrow">Arrow</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <p class="line"
            >Reviewed by
            <a
              href="#"
              class="mention"
              (click)="$event.preventDefault()"
              [rubyHoverCardTrigger]="card"
              [rubyHoverCardTriggerPlacement]="placement()"
              >&#64;{{ reviewer.id }}</a
            >
            today.</p
          >
          <ng-template #card>
            <ruby-hover-card [arrow]="arrow()">
              <p class="title">{{ reviewer.name }}</p>
              <p class="muted">Design engineer</p>
            </ruby-hover-card>
          </ng-template>
        </ng-container>
      </sc-section>
    </sc-page>

    <ng-template #profile>
      <ruby-hover-card class="profile">
        <div class="who">
          <span class="avatar big">{{ reviewer.initials }}</span>
          <div>
            <p class="title">{{ reviewer.name }}</p>
            <p class="muted">Design engineer</p>
            <p class="muted meta"><ruby-icon [icon]="calendar" /> Joined March 2024</p>
          </div>
        </div>
      </ruby-hover-card>
    </ng-template>

    <ng-template #preview>
      <ruby-hover-card [arrow]="false">
        <div class="thumb"></div>
        <p class="title">Motion rules</p>
        <p class="muted">Origin, direction, blur and one global speed.</p>
        <p class="muted meta"><ruby-icon [icon]="external" /> ruby.design/motion</p>
      </ruby-hover-card>
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .line {
      margin: 0;
      font-size: 14px;
      color: var(--fg-2);
    }
    .mention {
      color: var(--accent-fg);
      font-weight: 600;
      text-decoration: none;
      border-radius: 4px;
    }
    .avatar {
      display: inline-grid;
      place-items: center;
      width: 40px;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: linear-gradient(var(--ruby-600), var(--ruby-800));
      color: #fff;
      font: 600 13px var(--font);
      cursor: default;
      box-shadow:
        inset 0 1px 0 rgb(255 255 255 / 0.25),
        0 1px 2px rgb(0 0 0 / 0.2);
    }
    .avatar.big {
      width: 44px;
      height: 44px;
    }
    .profile {
      --ruby-hover-card-width: 240px;
    }
    .who {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    .who .avatar {
      flex: none;
    }
    .meta {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
      font-size: 12px;
    }
    .thumb {
      height: 96px;
      margin-bottom: 12px;
      border-radius: 10px;
      background: linear-gradient(135deg, var(--ruby-700), var(--violet-700));
    }
  `,
})
export class OvlHoverCardPage {
  protected readonly reviewer = REVIEWER;
  protected readonly sides = ['top', 'right', 'bottom', 'left'] as const;
  protected readonly placement = signal<(typeof this.sides)[number] | 'bottom'>('bottom');
  protected readonly arrow = signal(true);
  protected readonly placementOptions = pickOptions(['top', 'right', 'bottom', 'left'] as const);
  protected readonly calendar = rubyCalendar;
  protected readonly external = rubyExternalLink;
}
