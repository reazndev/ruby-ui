import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuTimeline, RuTimelineItem, RuTimelineLook, ruCheck, ruGitBranch, ruMessageSquare, ruTag, ruZap } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const ago = (minutes: number) => Date.now() - minutes * 60_000;

@Component({
  selector: 'sc-data-timeline-page',
  imports: [SC_KIT, RuTimeline, RuTimelineItem],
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
    </sc-page>
  `,
  styles: `.demo { width: 100%; max-width: 340px; }`,
})
export class DataTimelinePage {
  protected readonly versions: { name: string; label: string; look: RuTimelineLook }[] = [
    { name: 'A', label: 'Dot rail', look: 'rail' },
    { name: 'B', label: 'Icon badges', look: 'badges' },
    { name: 'C', label: 'Date column', look: 'dated' },
  ];
  protected readonly events = [
    { text: 'Deployed to production', at: ago(12), icon: ruCheck },
    { text: 'Review comment on the table', at: ago(95), icon: ruMessageSquare },
    { text: 'Tagged v0.4.0', at: ago(60 * 26), icon: ruTag },
    { text: 'Merged night-run into main', at: ago(60 * 24 * 3), icon: ruGitBranch },
    { text: 'Shape engine got faster', at: ago(60 * 24 * 9), icon: ruZap },
  ];
}
