import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyAvatar } from '@reazndev/ruby-ui/display';
import { RubyContentSwap, RubyInView } from '@reazndev/ruby-ui/effects';
import {
  RubyAlert,
  type RubyAlertVariant,
  RubyAutoSkeleton,
  RubyBanner,
  RubyEmptyState,
  type RubyEmptyStateVariant,
  RubySpinner,
  type RubyStatus,
  RubyStatusDot,
} from '@reazndev/ruby-ui/feedback';
import { rubyInbox, rubyPlus } from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { previewLoop } from '@showcase/browse/preview';
import { REVIEWER } from '@showcase/pages/demo-people';

import { DeployButton } from './button-preview';
import { FIT } from './fit';

/** The arc runs at three sizes; a button swaps its label for the spinner while it saves. */
@Component({
  selector: 'sc-spinner-preview',
  imports: [RubySpinner, DeployButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sizes">
      <ruby-spinner [size]="16" />
      <ruby-spinner [size]="24" />
      <ruby-spinner
        [size]="36"
        class="accent"
      />
    </div>
    <sc-deploy-button />
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 22px;
    }
    .sizes {
      display: flex;
      align-items: center;
      gap: 24px;
      color: var(--fg-2);
    }
    .accent {
      color: var(--accent-fg);
    }
  `,
})
export class SpinnerPreview {}

const BANNERS: Array<{ status: RubyStatus; text: string }> = [
  { status: 'warning', text: 'Billing fails Friday.' },
  { status: 'info', text: 'Maintenance on Sunday.' },
  { status: 'success', text: 'Domain verified.' },
];

/** A banner is dismissed and its height folds away; the next one arrives with another status. */
@Component({
  selector: 'sc-banner-preview',
  imports: [RubyBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-banner
      [status]="banner().status"
      dismissible
      [open]="open()"
      >{{ banner().text }}</ruby-banner
    >
    <div class="lines"><i></i><i></i><i></i></div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 14px;
      width: min(100%, 280px);
      align-self: start;
      margin-top: 8px;
    }
    .lines {
      display: grid;
      gap: 8px;
      padding: 0 14px;
    }
    .lines i {
      height: 8px;
      border-radius: 4px;
      background: var(--hover-fill);
    }
    .lines i:nth-child(2) {
      width: 80%;
    }
    .lines i:nth-child(3) {
      width: 55%;
    }
  `,
})
export class BannerPreview {
  private readonly index = signal(0);
  protected readonly banner = computed(() => BANNERS[this.index()]);
  protected readonly open = signal(true);

  constructor() {
    previewLoop(
      // The next status is set while the banner is folded away, so it opens in its own colour.
      BANNERS.flatMap((_, i) => [
        () => this.open.set(true),
        () => {
          this.open.set(false);
          return 1100;
        },
        () => {
          this.index.set((i + 1) % BANNERS.length);
          return 100;
        },
      ]),
    );
  }
}

const ALERTS: Array<{
  status: RubyStatus;
  variant: RubyAlertVariant;
  heading: string;
  text: string;
}> = [
  {
    status: 'warning',
    variant: 'block',
    heading: 'Unsaved changes',
    text: 'Leaving now discards them.',
  },
  {
    status: 'danger',
    variant: 'block',
    heading: 'Key revoked',
    text: 'Requests with it now fail.',
  },
  { status: 'success', variant: 'compact', heading: 'Connected', text: 'GitHub syncs every push.' },
  { status: 'info', variant: 'compact', heading: 'Read only', text: 'Ask an owner for access.' },
];

/** The alert cycles its statuses, first as a block with a heading, then as one compact line. */
@Component({
  selector: 'sc-alert-preview',
  imports: [RubyAlert, RubyInView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (a of shown(); track a.key) {
      <ruby-alert
        rubyInView
        [status]="a.status"
        [variant]="a.variant"
        [heading]="a.variant === 'block' ? a.heading : undefined"
        >{{ a.text }}</ruby-alert
      >
    }
  `,
  styles:
    ":host { display: grid; justify-items: center; width: min(100%, 280px); } ruby-alert:not([data-variant='compact']) { width: 100%; }",
})
export class AlertPreview {
  protected readonly shown = signal([{ ...ALERTS[0], key: 0 }]);

  constructor() {
    let key = 0;
    previewLoop(ALERTS.map((a) => () => this.shown.set([{ ...a, key: ++key }])));
  }
}

/** A profile card loads: its own content draws as bones, then the data lands without a shift. */
@Component({
  selector: 'sc-skeleton-preview',
  imports: [RubyCard, RubyAutoSkeleton, RubyAvatar, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-card
      class="fit"
      [rubySkeleton]="loading()"
    >
      <div class="head">
        <ruby-avatar
          [name]="reviewer.name"
          [size]="40"
        />
        <div class="who">
          <b>{{ reviewer.name }}</b>
          <small>Design engineer</small>
        </div>
      </div>
      <p>Ships the shape engine and keeps the motion honest.</p>
      <div class="actions">
        <button
          rubyButton
          size="sm"
          variant="primary"
          >Follow</button
        >
        <button
          rubyButton
          size="sm"
          >Message</button
        >
      </div>
    </ruby-card>
  `,
  styles: [
    FIT,
    `
      ruby-card {
        width: min(100% - 32px, 250px);
        --card-gap: 12px;
      }
      .head {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .who {
        display: grid;
        gap: 2px;
      }
      b {
        font-size: 14px;
        font-weight: 600;
        color: var(--fg);
      }
      small {
        font-size: 12px;
        color: var(--fg-3);
      }
      p {
        margin: 0;
        font-size: 13px;
        line-height: 1.45;
        color: var(--fg-2);
      }
      .actions {
        display: flex;
        gap: 8px;
      }
    `,
  ],
})
export class SkeletonPreview {
  protected readonly reviewer = REVIEWER;
  protected readonly loading = signal(false);

  constructor() {
    previewLoop([() => this.loading.set(false), () => this.loading.set(true)]);
  }
}

interface Service {
  name: string;
  status: RubyStatus;
  pulse: boolean;
  text: string;
}

const STAGES: Array<Pick<Service, 'status' | 'pulse' | 'text'>> = [
  { status: 'neutral', pulse: false, text: 'Queued' },
  { status: 'warning', pulse: true, text: 'Building' },
  { status: 'info', pulse: true, text: 'Deploying' },
  { status: 'success', pulse: false, text: 'Ready' },
];

/** Three deploys move through their stages; work in progress runs an arc around the dot. */
@Component({
  selector: 'sc-status-dot-preview',
  imports: [RubyStatusDot, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      @for (s of services(); track s.name) {
        <li>
          <ruby-status-dot
            [status]="s.status"
            [pulse]="s.pulse"
          />
          <span class="name">{{ s.name }}</span>
          <ruby-content-swap
            class="state"
            [key]="s.text"
            axis="y"
            >{{ s.text }}</ruby-content-swap
          >
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      width: min(100%, 220px);
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 14px;
      font-size: 14px;
    }
    li {
      display: grid;
      grid-template-columns: auto 44px 1fr;
      align-items: center;
      gap: 10px;
    }
    .name {
      color: var(--fg);
    }
    .state {
      color: var(--fg-3);
      font-size: 13px;
    }
  `,
})
export class StatusDotPreview {
  private readonly names = ['web', 'api', 'docs'];
  /** Each service's stage; they start one stage apart. */
  private readonly stages = signal([3, 1, 0]);
  protected readonly services = computed(() =>
    this.names.map((name, i): Service => ({ name, ...STAGES[this.stages()[i]] })),
  );

  constructor() {
    const next = () => this.stages.update((s) => s.map((x) => (x + 1) % STAGES.length));
    previewLoop([() => this.stages.set([3, 1, 0]), next, next, next]);
  }
}

/** One icon, one line, one action, in each of its three forms. */
@Component({
  selector: 'sc-empty-state-preview',
  imports: [RubyEmptyState, RubyButton, RubyInView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (v of shown(); track v.key) {
      <ruby-empty-state
        rubyInView
        [variant]="v.variant"
        [icon]="inbox"
        text="No issues yet"
      >
        <button
          rubyButton
          size="sm"
          [variant]="v.variant === 'row' ? 'secondary' : 'primary'"
          [icon]="plus"
          >{{ v.variant === 'row' ? 'Add' : 'New issue' }}</button
        >
      </ruby-empty-state>
    }
  `,
  styles: ':host { display: grid; width: min(100%, 280px); }',
})
export class EmptyStatePreview {
  protected readonly inbox = rubyInbox;
  protected readonly plus = rubyPlus;
  protected readonly shown = signal<Array<{ variant: RubyEmptyStateVariant; key: number }>>([
    { variant: 'well', key: 0 },
  ]);

  constructor() {
    let key = 0;
    previewLoop(
      (['well', 'badge', 'row'] as const).map(
        (variant) => () => this.shown.set([{ variant, key: ++key }]),
      ),
    );
  }
}
