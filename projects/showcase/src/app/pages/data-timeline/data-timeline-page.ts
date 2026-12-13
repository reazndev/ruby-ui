import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyTimeline, RubyTimelineItem, RubyTimelineLook } from '@reazndev/ruby-ui/data';
import {
  rubyCheck,
  rubyGitBranch,
  rubyMessageSquare,
  rubyRotateCw,
  rubyTag,
  rubyZap,
} from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';
import { demoLoad } from '../data-shared/demo-load';

const ago = (minutes: number) => Date.now() - minutes * 60_000;

const EVENTS = [
  { text: 'Deployed to production', at: ago(12), icon: rubyCheck },
  { text: 'Review comment on the table', at: ago(95), icon: rubyMessageSquare },
  { text: 'Tagged v0.4.0', at: ago(60 * 26), icon: rubyTag },
  { text: 'Merged night-run into main', at: ago(60 * 24 * 3), icon: rubyGitBranch },
  { text: 'Shape engine got faster', at: ago(60 * 24 * 9), icon: rubyZap },
];

@Component({
  selector: 'sc-data-timeline-page',
  imports: [SC_KIT, RubyTimeline, RubyTimelineItem, RubyButton, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Timeline" lede="Dated events, newest first.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ruby-timeline class="demo" [look]="v.look">
              @for (e of events; track e.text) {
                <ruby-timeline-item [time]="e.at" [icon]="e.icon">{{ e.text }}</ruby-timeline-item>
              }
            </ruby-timeline>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Try it">
        <div class="controls">
          <ruby-segmented [value]="look()" (valueChange)="look.set($event ?? 'badges')" aria-label="Look">
            <button rubyToggle="badges">Badges</button>
            <button rubyToggle="rail">Rail</button>
          </ruby-segmented>
          <ruby-segmented [value]="count()" (valueChange)="count.set($event ?? 5)" aria-label="Events">
            <button [rubyToggle]="1">One</button>
            <button [rubyToggle]="5">Five</button>
          </ruby-segmented>
          <button rubyButton [icon]="reloadIcon" [disabled]="load.loading()" (click)="load.reload()">Reload</button>
        </div>
        <ruby-timeline class="demo" [look]="look()" [loading]="load.loading()">
          @for (e of load.items().slice(0, count()); track e.text) {
            <ruby-timeline-item [time]="e.at" [icon]="e.icon">{{ e.text }}</ruby-timeline-item>
          }
        </ruby-timeline>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; max-width: 340px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; width: 100%; }
  `,
})
export class DataTimelinePage {
  protected readonly versions: { name: string; label: string; look: RubyTimelineLook }[] = [
    { name: 'Icon badges', label: 'look="badges", default', look: 'badges' },
    { name: 'Dot rail', label: 'look="rail"', look: 'rail' },
  ];
  protected readonly events = EVENTS;
  protected readonly reloadIcon = rubyRotateCw;
  protected readonly look = signal<RubyTimelineLook>('badges');
  protected readonly count = signal(5);
  protected readonly load = demoLoad(EVENTS);
}
