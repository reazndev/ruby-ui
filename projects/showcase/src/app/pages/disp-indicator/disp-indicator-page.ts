import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAvatar, RuButton, RuIcon, RuIconButton, RuIndicatorBadge, RuSwitch, ruBell, ruMail, ruMessageCircle, ruMinus, ruPlus } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-disp-indicator-page',
  imports: [SC_KIT, RuIndicatorBadge, RuAvatar, RuButton, RuIcon, RuIconButton, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Indicator" lede="A dot or a count pinned to a corner. The content gets a concave pocket cut around the mark, with an even gap; the mark and its pocket spring in and out together, and counts roll.">
      <div class="controls">
        <button ruIconButton round variant="raised" [icon]="icons.minus" aria-label="Fewer" (click)="count.set(count() > 0 ? count() - 1 : 0)"></button>
        <button ruIconButton round variant="raised" [icon]="icons.plus" aria-label="More" (click)="count.set(count() + 1)"></button>
        <button ruButton (click)="count.set(count() + 95)">+95</button>
        <ru-switch [checked]="on()" (checkedChange)="on.set($event)">Show</ru-switch>
      </div>

      <sc-section title="On avatars">
        <ru-indicator overlap="circle" [disabled]="!on()" tone="success" label="online"><ru-avatar name="Ada Lovelace" [size]="44" /></ru-indicator>
        <ru-indicator overlap="circle" [count]="count()" [disabled]="!on()" label="unread messages"><ru-avatar name="Grace Hopper" [size]="44" /></ru-indicator>
        <ru-indicator overlap="circle" position="bottom-end" text="New" [disabled]="!on()"><ru-avatar name="Linus T" [size]="56" /></ru-indicator>
        <ru-indicator [count]="count()" [disabled]="!on()"><ru-avatar name="Margaret" shape="square" [size]="44" /></ru-indicator>
      </sc-section>

      <sc-section title="On buttons and icons">
        <ru-indicator [count]="count()" [disabled]="!on()" label="notifications">
          <button ruIconButton variant="raised" [icon]="icons.bell" aria-label="Notifications"></button>
        </ru-indicator>
        <ru-indicator overlap="circle" [disabled]="!on()" processing label="syncing">
          <button ruIconButton round variant="raised" [icon]="icons.message" aria-label="Messages"></button>
        </ru-indicator>
        <ru-indicator [count]="count()" [disabled]="!on()" tone="info">
          <button ruButton variant="raised" [icon]="icons.mail">Inbox</button>
        </ru-indicator>
        <ru-indicator size="sm" [disabled]="!on()" label="new">
          <span class="ico"><ru-icon [icon]="icons.bell" /></span>
        </ru-indicator>
      </sc-section>

      <sc-section title="Positions and tones">
        @for (p of positions; track p) {
          <ru-indicator [position]="p" [disabled]="!on()" tone="danger"><span class="tile"></span></ru-indicator>
        }
        @for (t of tones; track t) {
          <ru-indicator [tone]="t" [count]="3" [disabled]="!on()"><span class="tile"></span></ru-indicator>
        }
        <ru-indicator [count]="0" showZero tone="neutral"><span class="tile"></span></ru-indicator>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .ico { display: inline-grid; place-items: center; width: 24px; height: 24px; font-size: 20px; color: var(--fg-2); }
    .tile { display: block; width: 44px; height: 44px; border-radius: 12px; background: var(--l-p1-bg); box-shadow: var(--l-p1); }
  `,
})
export class DispIndicatorPage {
  protected readonly count = signal(3);
  protected readonly on = signal(true);
  protected readonly positions = ['top-start', 'top-end', 'bottom-start', 'bottom-end'] as const;
  protected readonly tones = ['accent', 'success', 'warning', 'info'] as const;
  protected readonly icons = { bell: ruBell, mail: ruMail, message: ruMessageCircle, plus: ruPlus, minus: ruMinus };
}
