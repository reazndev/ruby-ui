import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuAvatar,
  RuButton,
  RuIcon,
  RuIconButton,
  RuIndicatorBadge,
  RuIndicatorPosition,
  RuSegmented,
  RuSwitch,
  RuToggle,
  RuTone,
  ruBell,
  ruInbox,
  ruMail,
  ruMessageSquare,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-disp-indicator-page',
  imports: [
    SC_KIT,
    RuIndicatorBadge,
    RuAvatar,
    RuButton,
    RuIconButton,
    RuIcon,
    RuSegmented,
    RuToggle,
    RuSwitch,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Indicator"
      lede="A dot or rolling count pinned to a corner. Where it overlaps, the host gets a G2 inverted (concave) cut-out drawn by the shape engine."
    >
      <sc-section title="Interactive concave cut-out">
        <div class="controls">
          <ru-segmented [value]="position()" (valueChange)="position.set($event ?? 'top-right')" aria-label="Position">
            <button ruToggle="top-right">Top right</button>
            <button ruToggle="top-left">Top left</button>
            <button ruToggle="bottom-right">Bottom right</button>
            <button ruToggle="bottom-left">Bottom left</button>
          </ru-segmented>
          <ru-segmented [value]="tone()" (valueChange)="tone.set($event ?? 'accent')" aria-label="Tone">
            <button ruToggle="accent">Accent</button>
            <button ruToggle="success">Success</button>
            <button ruToggle="warning">Warning</button>
            <button ruToggle="info">Info</button>
            <button ruToggle="danger">Danger</button>
          </ru-segmented>
          <ru-switch [(checked)]="pulse">Pulse</ru-switch>
          <ru-switch [(checked)]="hidden">Hidden</ru-switch>
          <div class="counter-btns">
            <button ruButton size="sm" (click)="bump(-1)">−1</button>
            <button ruButton size="sm" (click)="bump(1)">+1</button>
            <button ruButton size="sm" (click)="count.set(98)">98</button>
            <button ruButton size="sm" (click)="count.set(120)">120 (99+)</button>
            <button ruButton size="sm" (click)="count.set(0)">0</button>
          </div>
        </div>

        <div class="stage-row">
          <ru-indicator [count]="count()" [position]="position()" [tone]="tone()" [pulse]="pulse()" [hidden]="hidden()">
            <ru-avatar name="Ada Lovelace" shape="square" [size]="48" />
          </ru-indicator>

          <ru-indicator [count]="count()" [position]="position()" [tone]="tone()" [pulse]="pulse()" [hidden]="hidden()">
            <ru-avatar name="Grace Hopper" shape="circle" [size]="48" />
          </ru-indicator>

          <ru-indicator [count]="count()" [position]="position()" [tone]="tone()" [pulse]="pulse()" [hidden]="hidden()">
            <button ruIconButton variant="raised" size="lg" [icon]="bellIcon" aria-label="Notifications"></button>
          </ru-indicator>

          <ru-indicator [position]="position()" [tone]="tone()" [pulse]="pulse()" [hidden]="hidden()">
            <button ruIconButton variant="raised" size="lg" round [icon]="mailIcon" aria-label="Messages"></button>
          </ru-indicator>
        </div>
      </sc-section>

      <sc-section title="Dot, count, max and processing states">
        <div class="stage-row">
          <div class="item">
            <ru-indicator tone="success" pulse position="bottom-right" aria-label="Online">
              <ru-avatar name="Mara Quist" [size]="44" />
            </ru-indicator>
            <span>Dot + pulse</span>
          </div>

          <div class="item">
            <ru-indicator [count]="7" tone="accent" aria-label="7 unread">
              <button ruIconButton variant="raised" size="lg" [icon]="inboxIcon" aria-label="Inbox"></button>
            </ru-indicator>
            <span>Single digit</span>
          </div>

          <div class="item">
            <ru-indicator [count]="142" [max]="99" tone="danger" aria-label="142 alerts">
              <button ruIconButton variant="raised" size="lg" [icon]="bellIcon" aria-label="Alerts"></button>
            </ru-indicator>
            <span>Over max (99+)</span>
          </div>

          <div class="item">
            <ru-indicator label="New" tone="info" position="top-right">
              <div class="tile"><ru-icon [icon]="chatIcon" /></div>
            </ru-indicator>
            <span>Label pill</span>
          </div>

          <div class="item">
            <ru-indicator [count]="0" showZero tone="neutral" position="top-right">
              <ru-avatar name="Jun Park" shape="square" [size]="44" />
            </ru-indicator>
            <span>showZero</span>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
    }
    .counter-btns {
      display: inline-flex;
      gap: 6px;
    }
    .stage-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 28px;
      padding: 8px 4px;
    }
    .item {
      display: grid;
      justify-items: center;
      gap: 10px;
      color: var(--fg-3);
      font-size: 12px;
    }
    .tile {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background: linear-gradient(var(--s1-top), var(--s1-bot));
      box-shadow: inset 0 0 0 1px var(--s1-ring);
      color: var(--fg);
      font-size: 20px;
    }
  `,
})
export class DispIndicatorPage {
  protected readonly position = signal<RuIndicatorPosition>('top-right');
  protected readonly tone = signal<RuTone>('accent');
  protected readonly count = signal(5);
  protected readonly pulse = signal(false);
  protected readonly hidden = signal(false);

  protected readonly bellIcon = ruBell;
  protected readonly mailIcon = ruMail;
  protected readonly inboxIcon = ruInbox;
  protected readonly chatIcon = ruMessageSquare;

  protected bump(delta: number): void {
    this.count.update((n) => Math.max(0, n + delta));
  }
}
