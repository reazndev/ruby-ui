import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyTimeline, RubyTimelineItem, type RubyTimelineLook } from '@reazndev/ruby-ui/data';
import {
  rubyCheck,
  rubyGitBranch,
  rubyMessageSquare,
  rubyTag,
  rubyZap,
} from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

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
  imports: [SC_KIT, RubyTimeline, RubyTimelineItem, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Timeline"
      lede="Dated events, newest first."
    >
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version
            [name]="v.name"
            [label]="v.label"
          >
            <ruby-timeline
              class="demo"
              [look]="v.look"
            >
              @for (e of events; track e.text) {
                <ruby-timeline-item
                  [time]="e.at"
                  [icon]="e.icon"
                  >{{ e.text }}</ruby-timeline-item
                >
              }
            </ruby-timeline>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Single event">
        <ng-container *rubyLazy>
          <ruby-timeline class="demo">
            <ruby-timeline-item
              [time]="events[0].at"
              [icon]="events[0].icon"
              >{{ events[0].text }}</ruby-timeline-item
            >
          </ruby-timeline>
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-timeline
            class="demo"
            loading
          >
            @for (e of events; track e.text) {
              <ruby-timeline-item
                [time]="e.at"
                [icon]="e.icon"
                >{{ e.text }}</ruby-timeline-item
              >
            }
          </ruby-timeline>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ look: look(), loading: loading() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'badges')"
              aria-label="Look"
          /></label>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-timeline
            class="demo"
            [look]="look()"
            [loading]="loading()"
          >
            <ruby-timeline-item
              [time]="events[0].at"
              [icon]="events[0].icon"
              >Deployed to production</ruby-timeline-item
            >
            <ruby-timeline-item
              [time]="events[1].at"
              [icon]="events[1].icon"
              >Review comment on the table</ruby-timeline-item
            >
            <ruby-timeline-item
              [time]="events[2].at"
              [icon]="events[2].icon"
              >Tagged v0.4.0</ruby-timeline-item
            >
          </ruby-timeline>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo {
      width: 100%;
      max-width: 340px;
    }
  `,
})
export class DataTimelinePage {
  protected readonly versions: Array<{ name: string; label: string; look: RubyTimelineLook }> = [
    { name: 'Icon badges', label: 'look="badges", default', look: 'badges' },
    { name: 'Dot rail', label: 'look="rail"', look: 'rail' },
  ];
  protected readonly events = EVENTS;
  protected readonly look = signal<RubyTimelineLook>('badges');
  protected readonly loading = signal(false);
  protected readonly lookOptions = pickOptions<RubyTimelineLook>(['badges', 'rail']);
}
