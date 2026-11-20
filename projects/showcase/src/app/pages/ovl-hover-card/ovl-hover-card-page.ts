import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuHoverCard, RuHoverCardTrigger, RuIcon, ruCalendar, ruExternalLink } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { OVL_STYLES } from '../ovl-shared/ovl-shared';

@Component({
  selector: 'sc-ovl-hover-card-page',
  imports: [SC_KIT, RuHoverCard, RuHoverCardTrigger, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Hover card" lede="A preview that grows from a link or avatar while the pointer rests on it.">
      <sc-versions>
        <sc-version name="A" label="Profile, arrow">
          <p class="line">Reviewed by <a href="#" class="mention" (click)="$event.preventDefault()" [ruHoverCardTrigger]="profile">&#64;mira</a> today.</p>
        </sc-version>
        <sc-version name="B" label="Avatar, side">
          <button class="avatar" aria-label="Mira Holt" [ruHoverCardTrigger]="profile" ruHoverCardTriggerPlacement="right">MH</button>
        </sc-version>
        <sc-version name="C" label="Link preview">
          <p class="line">Read the <a href="#" class="mention" (click)="$event.preventDefault()" [ruHoverCardTrigger]="preview">motion notes</a>.</p>
        </sc-version>
      </sc-versions>
    </sc-page>

    <ng-template #profile>
      <ru-hover-card arrow>
        <div class="who">
          <span class="avatar big">MH</span>
          <div>
            <p class="title">Mira Holt</p>
            <p class="muted">Design engineer</p>
          </div>
        </div>
        <p class="muted meta"><ru-icon [icon]="calendar" /> Joined March 2024</p>
      </ru-hover-card>
    </ng-template>

    <ng-template #preview>
      <ru-hover-card>
        <div class="thumb"></div>
        <p class="title">Motion rules</p>
        <p class="muted">Origin, direction, blur and one global speed.</p>
        <p class="muted meta"><ru-icon [icon]="external" /> ruby.design/motion</p>
      </ru-hover-card>
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .line { margin: 0; font-size: 14px; color: var(--fg-2); }
    .mention { color: var(--accent-fg); font-weight: 600; text-decoration: none; border-radius: 4px; }
    .avatar {
      display: inline-grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%;
      background: linear-gradient(var(--ruby-600), var(--ruby-800)); color: #fff; font: 600 13px var(--font); cursor: default;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.25), 0 1px 2px rgb(0 0 0 / 0.2);
    }
    .avatar.big { width: 44px; height: 44px; }
    .who { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
    .meta { display: flex; align-items: center; gap: 6px; margin-top: 8px; font-size: 12px; }
    .thumb { height: 96px; margin-bottom: 12px; border-radius: 10px; background: linear-gradient(135deg, var(--ruby-700), var(--violet-700)); }
  `,
})
export class OvlHoverCardPage {
  protected readonly calendar = ruCalendar;
  protected readonly external = ruExternalLink;
}
