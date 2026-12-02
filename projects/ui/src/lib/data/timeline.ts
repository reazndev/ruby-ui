import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, contentChildren, inject, input } from '@angular/core';
import { RuStagger } from '../effects/in-view';
import { RuAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RuIcon, RuIconData, ruCircle } from '../icons';
import { sampleRows, sampleText } from './placeholder';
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
 *   <ru-timeline [loading]="!events()">
 *     <ru-timeline-item [time]="t" [icon]="ruCheck">Deployed</ru-timeline-item>
 *   </ru-timeline>
 *
 * `loading` draws the events as skeleton bones, over sample events while there are none yet.
 */
@Component({
  selector: 'ru-timeline',
  imports: [RuTimelineItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    { directive: RuStagger, inputs: ['ruStaggerStep: step'] },
    { directive: RuAutoSkeleton, inputs: ['ruSkeleton: loading', 'ruSkeletonDelay', 'ruSkeletonMinDuration', 'ruSkeletonFrom'] },
  ],
  host: { class: 'ru-timeline', role: 'list', '[attr.data-look]': 'look()' },
  template: `
    <ng-content />
    @if (sampling()) {
      @for (i of samples; track i) {
        <ru-timeline-item [time]="now" [icon]="sampleIcon">{{ sample(i, 2) }}</ru-timeline-item>
      }
    }
  `,
  styleUrl: './timeline.scss',
})
export class RuTimeline {
  readonly look = input<RuTimelineLook>('badges');

  private readonly items = contentChildren(RuTimelineItem);
  private readonly skeleton = inject(RuAutoSkeleton);
  /** Loading with no events yet: sample events lay the list out for the bones. */
  protected readonly sampling = computed(() => this.skeleton.loading() && this.items().length === 0);
  protected readonly samples = sampleRows();
  protected readonly sample = sampleText;
  protected readonly sampleIcon = ruCircle;
  protected readonly now = Date.now();
}
