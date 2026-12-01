import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  RuAvatar,
  RuBento,
  RuBentoItem,
  RuButton,
  RuChip,
  RuDotText,
  RuFeatureCard,
  RuProgress,
  RuSlidingNumber,
  RuToaster,
} from '@reazndev/ruby-ui';

/** XP a level needs, growing a little each level. */
const need = (level: number) => 100 + level * 25;

/** The feature bento: small, playable versions of what the bot does in a server. */
@Component({
  selector: 'lr-features',
  imports: [RuBento, RuBentoItem, RuFeatureCard, RuSlidingNumber, RuProgress, RuAvatar, RuButton, RuChip, RuDotText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-bento rowHeight="220px">
      <ru-feature-card ruBentoItem cols="2" rows="2" heading="Levels" text="XP for every message and every minute in voice, with ranks and leaderboards.">
        <div class="rank">
          <ru-avatar name="leurs" src="logo.png" [size]="56" status="online" />
          <div class="who">
            <span class="user">you</span>
            <span class="lvl">Level <ru-sliding-number [value]="level()" /></span>
          </div>
          <span class="xp"><ru-sliding-number [value]="xp()" /> / {{ needed() }} XP</span>
          <ru-progress class="bar" [value]="xp()" [max]="needed()" aria-label="XP to the next level" />
          <button ruButton variant="primary" size="sm" (click)="chat()">Send a message</button>
        </div>
      </ru-feature-card>

      <ru-feature-card ruBentoItem cols="2" heading="Economy" text="Beg once a day, work your jobs, flip a coin for the rest.">
        <div class="wallet">
          <span class="coins"><ru-sliding-number [value]="coins()" /><small>coins</small></span>
          <div class="row">
            <button ruButton size="sm" [disabled]="begged()" (click)="beg()">{{ begged() ? 'Come back tomorrow' : '-beg' }}</button>
            <button ruButton size="sm" variant="raised" [disabled]="coins() < 50" (click)="gamble()">-gamble 50</button>
          </div>
        </div>
      </ru-feature-card>

      <ru-feature-card ruBentoItem heading="Moderation" text="Warnings, timeouts, jail and a full mod log.">
        <div class="chips">
          <ru-chip variant="raised">-warn</ru-chip>
          <ru-chip variant="raised">-mute</ru-chip>
          <ru-chip variant="raised">-jail</ru-chip>
          <ru-chip variant="raised" tone="danger">-ban</ru-chip>
        </div>
      </ru-feature-card>

      <ru-feature-card ruBentoItem heading="Time zones" text="-time @friend shows their local time.">
        <ru-dot-text class="clock" [text]="clock()" [cells]="5" align="center" [dot]="5" />
      </ru-feature-card>

      <ru-feature-card ruBentoItem cols="2" heading="Clownboard" text="Enough clown votes and the message goes on the board.">
        <div class="clown">
          <button ruButton variant="raised" (click)="clown()" [disabled]="posted()">🤡 <ru-sliding-number [value]="votes()" /> / {{ threshold }}</button>
          <span class="note">{{ posted() ? 'Posted to #clownboard' : 'Vote on “i can totally finish this tonight”' }}</span>
        </div>
      </ru-feature-card>

      <ru-feature-card ruBentoItem cols="2" heading="Integrations" text="Last.fm now playing, AI answers and translation, weather and image search.">
        <div class="chips">
          @for (c of integrations; track c) {
            <ru-chip variant="tint" tone="accent">{{ c }}</ru-chip>
          }
        </div>
      </ru-feature-card>
    </ru-bento>
  `,
  styles: `
    :host { display: block; text-align: start; }
    .rank { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 12px 14px; width: min(340px, 100%); }
    .who { display: flex; flex-direction: column; }
    .user { font-weight: 650; color: var(--fg); }
    .lvl { color: var(--fg-2); font-size: 14px; font-variant-numeric: tabular-nums; }
    .xp { color: var(--fg-3); font-size: 13px; font-variant-numeric: tabular-nums; }
    .bar { grid-column: 1 / -1; }
    .rank button { grid-column: 1 / -1; justify-self: center; }
    .wallet { display: flex; flex-direction: column; align-items: center; gap: 14px; }
    .coins { display: flex; align-items: baseline; gap: 8px; font-size: 44px; font-weight: 650; letter-spacing: -0.03em; color: var(--fg); font-variant-numeric: tabular-nums; }
    .coins small { font-size: 14px; font-weight: 500; letter-spacing: 0; color: var(--fg-3); }
    .row { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; padding: 0 12px; }
    .clock { color: var(--accent-fg); }
    .clown { display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .clown button { font-variant-numeric: tabular-nums; }
    .note { color: var(--fg-3); font-size: 13px; }
  `,
})
export class LrFeatures {
  private readonly toaster = inject(RuToaster);

  protected readonly level = signal(12);
  protected readonly xp = signal(212);
  protected readonly needed = computed(() => need(this.level()));

  protected readonly coins = signal(240);
  protected readonly begged = signal(false);

  protected readonly threshold = 5;
  protected readonly votes = signal(3);
  protected readonly posted = computed(() => this.votes() >= this.threshold);

  protected readonly integrations = ['Last.fm', 'DeepSeek AI', 'Translate', 'Weather', 'Google Images'];

  protected readonly clock = signal(this.time());

  constructor() {
    const timer = setInterval(() => this.clock.set(this.time()), 5000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected chat(): void {
    const xp = this.xp() + 15 + Math.floor(Math.random() * 11);
    if (xp >= this.needed()) {
      this.xp.set(xp - this.needed());
      this.level.update((l) => l + 1);
      this.toaster.show({ title: `GG, you reached level ${this.level()}`, status: 'success' });
    } else {
      this.xp.set(xp);
    }
  }

  protected beg(): void {
    const got = 1 + Math.floor(Math.random() * 10);
    this.coins.update((c) => c + got);
    this.begged.set(true);
    this.toaster.show({ title: `Someone gave you ${got} coins`, body: 'You can beg again tomorrow.' });
  }

  protected gamble(): void {
    const won = Math.random() < 0.5;
    this.coins.update((c) => c + (won ? 50 : -50));
    this.toaster.show(won ? { title: 'Heads. You won 50 coins', status: 'success' } : { title: 'Tails. You lost 50 coins', status: 'danger' });
  }

  protected clown(): void {
    this.votes.update((v) => v + 1);
    if (this.posted()) this.toaster.show({ title: 'Posted to the clownboard', body: `${this.threshold} clown votes`, status: 'info' });
  }

  private time(): string {
    return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
}
