import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';
import { RuStagger } from '../effects/in-view';
import { RuIcon, RuIconData } from '../icons';
import { RuRelativeTimePipe, RuTimeInput } from './relative-time';

/**
 * - `badges`: raised round icon badges on the connector; the time sits under the text.
 * - `rail`: small dots on a thin connector; the time sits on the right.
 */
export type RuTimelineLook = 'badges' | 'rail';

/**
 * One dated event. Its content is the description.
 *
 *   <ru-timeline-item [time]="pushedAt" [icon]="ruGitBranch">Pushed to main</ru-timeline-item>
 */
@Component({
  selector: 'ru-timeline-item',
  imports: [RuIcon, RuRelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ru-tl-item', role: 'listitem' },
  template: `
    <span class="ru-tl-marker" aria-hidden="true">
      @if (icon(); as i) {
        <ru-icon [icon]="i" />
      }
    </span>
    <div class="ru-tl-body"><ng-content /></div>
    <time class="ru-tl-time" [attr.datetime]="iso()" [title]="full()">{{ time() | ruRelativeTime }}</time>
  `,
})
export class RuTimelineItem {
  readonly time = input.required<RuTimeInput>();
  readonly icon = input<RuIconData>();

  private readonly date = computed(() => new Date(this.time()));
  protected readonly iso = computed(() => this.date().toISOString());
  protected readonly full = computed(() => this.date().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }));
}

/**
 * A vertical list of dated events joined by a connector line. Items enter one after another the
 * first time the list scrolls into view.
 *
 *   <ru-timeline>
 *     <ru-timeline-item [time]="t" [icon]="ruCheck">Deployed</ru-timeline-item>
 *   </ru-timeline>
 */
@Component({
  selector: 'ru-timeline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: RuStagger, inputs: ['ruStagger: entrance', 'ruStaggerStep: step'] }],
  host: { class: 'ru-timeline', role: 'list', '[attr.data-look]': 'look()' },
  template: `<ng-content />`,
  styleUrl: './timeline.scss',
})
export class RuTimeline {
  readonly look = input<RuTimelineLook>('badges');
}
