import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuButton,
  RuSegmented,
  RuTimeline,
  RuTimelineItem,
  RuTimelineLook,
  RuToggle,
  ruCheck,
  ruGitBranch,
  ruMessageSquare,
  ruRotateCw,
  ruTag,
  ruZap,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { demoLoad } from '../data-shared/demo-load';

const ago = (minutes: number) => Date.now() - minutes * 60_000;

const EVENTS = [
  { text: 'Deployed to production', at: ago(12), icon: ruCheck },
  { text: 'Review comment on the table', at: ago(95), icon: ruMessageSquare },
  { text: 'Tagged v0.4.0', at: ago(60 * 26), icon: ruTag },
  { text: 'Merged night-run into main', at: ago(60 * 24 * 3), icon: ruGitBranch },
  { text: 'Shape engine got faster', at: ago(60 * 24 * 9), icon: ruZap },
];

@Component({
  selector: 'sc-data-timeline-page',
  imports: [SC_KIT, RuTimeline, RuTimelineItem, RuButton, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Timeline" lede="Dated events, newest first.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-timeline class="demo" [look]="v.look">
              @for (e of events; track e.text) {
                <ru-timeline-item [time]="e.at" [icon]="e.icon">{{ e.text }}</ru-timeline-item>
              }
            </ru-timeline>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Try it">
        <div class="controls">
          <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'badges')" aria-label="Look">
            <button ruToggle="badges">Badges</button>
            <button ruToggle="rail">Rail</button>
          </ru-segmented>
          <ru-segmented [value]="count()" (valueChange)="count.set($event ?? 5)" aria-label="Events">
            <button [ruToggle]="1">One</button>
            <button [ruToggle]="5">Five</button>
          </ru-segmented>
          <button ruButton [icon]="reloadIcon" [disabled]="load.loading()" (click)="load.reload()">Reload</button>
        </div>
        <ru-timeline class="demo" [look]="look()" [loading]="load.loading()">
          @for (e of load.items().slice(0, count()); track e.text) {
            <ru-timeline-item [time]="e.at" [icon]="e.icon">{{ e.text }}</ru-timeline-item>
          }
        </ru-timeline>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; max-width: 340px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; width: 100%; }
  `,
})
export class DataTimelinePage {
  protected readonly versions: { name: string; label: string; look: RuTimelineLook }[] = [
    { name: 'Icon badges', label: 'look="badges", default', look: 'badges' },
    { name: 'Dot rail', label: 'look="rail"', look: 'rail' },
  ];
  protected readonly events = EVENTS;
  protected readonly reloadIcon = ruRotateCw;
  protected readonly look = signal<RuTimelineLook>('badges');
  protected readonly count = signal(5);
  protected readonly load = demoLoad(EVENTS);
}
