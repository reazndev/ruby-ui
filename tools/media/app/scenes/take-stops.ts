import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RUBY_SPEEDS, RubyMotion } from '@reazndev/ruby-ui';
import { RubyButton, RubyIconButton, RubySplitButton } from '@reazndev/ruby-ui/actions';
import { RubyAreaChart } from '@reazndev/ruby-ui/charts';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyTimelineImports } from '@reazndev/ruby-ui/data';
import { RubyAvatar, RubyProgress } from '@reazndev/ruby-ui/display';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import {
  rubyCalendarClock,
  rubyCheck,
  rubyGitBranch,
  rubyGlobe,
  RubyIcon,
  rubyPlus,
  rubyRocket,
  rubyUndo2,
} from '@reazndev/ruby-ui/icons';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
import { RubyTabsImports } from '@reazndev/ruby-ui/navigation';
import { RubyMenuImports } from '@reazndev/ruby-ui/overlays';
import { RubySegmentedImports } from '@reazndev/ruby-ui/segmented-control';
import { TEAM } from '@showcase/pages/demo-people';

/** Deploying takes a second, then the button says so. */
@Component({
  selector: 'media-button-stop',
  imports: [RubyButton],
  template: `
    <button
      rubyButton
      size="lg"
      >Cancel</button
    >
    <button
      data-cue="deploy"
      rubyButton
      size="lg"
      variant="primary"
      [icon]="done() ? check : plus"
      [loading]="busy()"
      (click)="deploy()"
      >{{ done() ? 'Deployed' : 'Deploy' }}</button
    >
  `,
  styles: ':host { display: flex; gap: 10px; zoom: 1.5; }',
})
export class ButtonStop {
  protected readonly plus = rubyPlus;
  protected readonly check = rubyCheck;
  protected readonly busy = signal(false);
  protected readonly done = signal(false);

  protected deploy(): void {
    this.busy.set(true);
    setTimeout(() => {
      this.busy.set(false);
      this.done.set(true);
    }, 1100);
  }
}

@Component({
  selector: 'media-tabs-stop',
  imports: [RubyTabsImports, RubyTimelineImports, RubyAreaChart, RubyAvatar],
  template: `
    <ruby-tabs
      [(value)]="tab"
      [fill]="true"
    >
      <ruby-tab-list aria-label="Project">
        <button
          rubyTab
          value="usage"
          >Usage</button
        >
        <button
          data-cue="tab-activity"
          rubyTab
          value="activity"
          >Activity</button
        >
        <button
          data-cue="tab-members"
          rubyTab
          value="members"
          >Members</button
        >
      </ruby-tab-list>
      <div
        rubyTabPanel
        value="usage"
      >
        <ruby-area-chart
          [labels]="days"
          [series]="usage"
          aria-label="Requests per day"
        />
      </div>
      <div
        rubyTabPanel
        value="activity"
      >
        <ruby-timeline>
          @for (event of events; track event.text) {
            <ruby-timeline-item
              [time]="event.at"
              [icon]="event.icon"
              >{{ event.text }}</ruby-timeline-item
            >
          }
        </ruby-timeline>
      </div>
      <div
        rubyTabPanel
        value="members"
      >
        <ul>
          @for (person of people; track person.id) {
            <li>
              <ruby-avatar
                [name]="person.name"
                [size]="28"
              />
              <span>{{ person.name }}</span>
              <span class="mail">{{ person.email }}</span>
            </li>
          }
        </ul>
      </div>
    </ruby-tabs>
  `,
  styles: `
    :host {
      display: flex;
      width: 440px;
      height: 226px;
      font-size: 13px;
      --ruby-area-chart-height: 156px;
    }
    ruby-tabs {
      flex: 1;
    }
    [rubyTabPanel] {
      padding: 14px 16px;
    }
    ul {
      display: grid;
      gap: 9px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .mail {
      margin-left: auto;
      color: var(--fg-3);
    }
  `,
})
export class TabsStop {
  protected readonly tab = signal<string | undefined>('usage');
  protected readonly days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  protected readonly usage = [{ name: 'Requests', values: [420, 580, 510, 740, 690, 880, 960] }];
  protected readonly people = TEAM.slice(0, 4);
  protected readonly events = [
    { text: 'Deployed to production', at: minutesAgo(2), icon: rubyRocket },
    { text: 'Deniz approved the release', at: minutesAgo(18), icon: rubyCheck },
    { text: 'Branch corners pushed', at: minutesAgo(64), icon: rubyGitBranch },
  ];
}

function minutesAgo(minutes: number): Date {
  return new Date(Date.now() - minutes * 60_000);
}

@Component({
  selector: 'media-card-stop',
  imports: [RubyCardImports, RubyIconButton, RubySlidingNumber],
  template: `
    <ruby-card>
      <div rubyCardHeader>Credits</div>
      <ruby-sliding-number [value]="credits()" />
      <div rubyCardFooter>Resets in 9 days</div>
      <button
        data-cue="add-credits"
        rubyCardAction
        rubyIconButton
        round
        variant="secondary"
        size="lg"
        [icon]="plus"
        aria-label="Add credits"
        (click)="add()"
      ></button>
    </ruby-card>
  `,
  styles: `
    :host {
      width: 250px;
      zoom: 1.35;
    }
    ruby-sliding-number {
      font-size: 46px;
      font-weight: 650;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class CardStop {
  protected readonly plus = rubyPlus;
  protected readonly credits = signal(1250);

  protected add(): void {
    this.credits.update((value) => value + 250);
  }
}

@Component({
  selector: 'media-menu-stop',
  imports: [RubySplitButton, RubyMenuImports, RubyIcon],
  template: `
    <ruby-split-button
      size="lg"
      placement="bottom"
      [menu]="more"
      menuLabel="More deploy options"
      >Deploy</ruby-split-button
    >
    <ng-template #more>
      <ruby-menu>
        @for (action of actions; track action.label) {
          <button
            rubyMenuItem
            [attr.data-cue]="action.id"
            ><ruby-icon [icon]="action.icon" />{{ action.label }}</button
          >
        }
      </ruby-menu>
    </ng-template>
  `,
  styles: ':host { width: 80px; height: 190px; }',
})
export class MenuStop {
  protected readonly actions = [
    { id: 'staging', label: 'Deploy to staging', icon: rubyGlobe },
    { id: 'branch', label: 'Deploy a branch', icon: rubyGitBranch },
    { id: 'schedule', label: 'Schedule', icon: rubyCalendarClock },
    { id: 'back', label: 'Roll back', icon: rubyUndo2 },
  ];
}

/** The segmented control sets the real motion speed, so everything below follows it. */
@Component({
  selector: 'media-speed-stop',
  imports: [RubySegmentedImports, RubySwitch, RubyProgress, RubySlidingNumber],
  template: `
    <ruby-segmented
      [value]="motion.speed()"
      (valueChange)="setSpeed($event)"
      aria-label="Motion speed"
    >
      @for (speed of speeds; track speed.name; let i = $index) {
        <button
          [attr.data-cue]="'speed-' + i"
          [rubyToggle]="i"
          >{{ speed.name }}</button
        >
      }
    </ruby-segmented>
    <div class="row">
      <ruby-switch
        [checked]="full()"
        aria-label="Auto-deploy"
      />
      <ruby-progress
        [value]="share()"
        aria-label="Quota used"
      />
      <ruby-sliding-number [value]="share()" />
    </div>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 34px;
      zoom: 1.2;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 18px;
    }
    ruby-progress {
      width: 190px;
    }
    ruby-sliding-number {
      width: 2ch;
      font-size: 22px;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class SpeedStop {
  readonly playing = input(false);
  protected readonly motion = inject(RubyMotion);
  protected readonly speeds = RUBY_SPEEDS;
  protected readonly full = signal(false);
  protected readonly share = computed(() => (this.full() ? 92 : 18));

  constructor() {
    effect((onCleanup) => {
      if (this.playing()) {
        const timer = setInterval(() => this.full.update((full) => !full), 1000);
        onCleanup(() => clearInterval(timer));
      }
    });
  }

  protected setSpeed(speed: number | null): void {
    if (speed !== null) {
      this.motion.setSpeed(speed);
    }
  }
}
