import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RU_TOUR,
  RuBadge,
  RuButton,
  RuCard,
  RuField,
  RuIcon,
  RuIconButton,
  RuInput,
  RuSwitch,
  RuTourStep,
  ruBell,
  ruCompass,
  ruPlus,
  ruSearch,
  ruSettings,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-ovl-tour-page',
  imports: [SC_KIT, RU_TOUR, RuButton, RuIconButton, RuCard, RuField, RuInput, RuIcon, RuBadge, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Tour"
      lede="Step-by-step coachmarks anchored via floating-ui with a G2-smoothed spotlight cut-out drawn by the shape engine. Moving between steps travels in the direction of travel."
    >
      <sc-section title="Interactive walkthrough">
        <div class="controls">
          <button ruButton variant="primary" [icon]="compassIcon" (click)="start()">Start tour</button>
          <ru-switch [(checked)]="dismissible">Dismiss on backdrop click</ru-switch>
          <span class="state">{{ status() }}</span>
        </div>

        <ru-card class="workspace">
          <div class="ws-bar">
            <ru-field class="ws-search" ruTourTarget="tour-search">
              <ru-icon [icon]="searchIcon" />
              <input ruInput placeholder="Search workspace" aria-label="Search workspace" />
            </ru-field>
            <div class="ws-actions">
              <button ruIconButton variant="raised" [icon]="bellIcon" aria-label="Notifications" ruTourTarget="tour-bell"></button>
              <button ruIconButton variant="raised" [icon]="settingsIcon" aria-label="Settings" ruTourTarget="tour-settings"></button>
              <button ruButton variant="primary" size="sm" [icon]="plusIcon" ruTourTarget="tour-create">New project</button>
            </div>
          </div>

          <div class="ws-grid">
            <div class="ws-tile" ruTourTarget="tour-metrics">
              <span class="ws-k">Deployments</span>
              <strong class="ws-v">128 <ru-badge tone="success">Healthy</ru-badge></strong>
              <p class="ws-p">Zero failed builds across production over the past 14 days.</p>
            </div>
            <div class="ws-tile" ruTourTarget="tour-activity">
              <span class="ws-k">Recent activity</span>
              <strong class="ws-v">v2.4.0 shipped</strong>
              <p class="ws-p">Shape engine G2 corners enabled across all floating surfaces.</p>
            </div>
          </div>
        </ru-card>

        <ru-tour
          [(open)]="open"
          [(step)]="step"
          [steps]="steps"
          [dismissible]="dismissible()"
          (finished)="status.set('Tour completed')"
          (skipped)="status.set('Skipped at step ' + ($event + 1))"
        />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
      margin-bottom: 16px;
    }
    .state {
      color: var(--fg-3);
      font-size: 13px;
    }
    .workspace {
      width: 100%;
    }
    .ws-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 16px;
    }
    .ws-search {
      flex: 1 1 220px;
      max-width: 300px;
    }
    .ws-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .ws-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
    }
    .ws-tile {
      padding: 14px 16px;
      border-radius: var(--r-float);
      border: 1px solid var(--row-line);
      background: var(--page);
    }
    .ws-k {
      display: block;
      color: var(--fg-3);
      font-size: 12px;
      margin-bottom: 4px;
    }
    .ws-v {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--fg);
      font-size: 17px;
      font-weight: 600;
    }
    .ws-p {
      margin: 6px 0 0;
      color: var(--fg-2);
      font-size: 13px;
      line-height: 1.45;
    }
  `,
})
export class OvlTourPage {
  protected readonly open = signal(false);
  protected readonly step = signal(0);
  protected readonly dismissible = signal(true);
  protected readonly status = signal('Click Start tour or use ArrowLeft / ArrowRight / Escape inside the tour.');

  protected readonly compassIcon = ruCompass;
  protected readonly searchIcon = ruSearch;
  protected readonly bellIcon = ruBell;
  protected readonly settingsIcon = ruSettings;
  protected readonly plusIcon = ruPlus;

  protected readonly steps: RuTourStep[] = [
    {
      target: 'tour-search',
      title: 'Quick workspace search',
      description: 'Find projects, issues and docs from one place. The spotlight cut-out follows this pill with G2 smoothing.',
      placement: 'bottom-start',
    },
    {
      target: 'tour-create',
      title: 'Create a new project',
      description: 'Start from a template or connect an existing repository in seconds.',
      placement: 'bottom-end',
    },
    {
      target: 'tour-metrics',
      title: 'Live deployment health',
      description: 'Watch build velocity and uptime at a glance. Use ArrowLeft and ArrowRight to step back and forth.',
      placement: 'top',
    },
    {
      target: 'tour-bell',
      title: 'Stay in the loop',
      description: 'Review mentions, approvals and deploy alerts without leaving your workspace.',
      placement: 'bottom-end',
    },
  ];

  protected start(): void {
    this.step.set(0);
    this.open.set(true);
    this.status.set('Tour active');
  }
}
