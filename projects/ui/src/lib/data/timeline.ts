import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { RubyStagger } from '@reazndev/ruby-ui/effects';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';

import { injectRubyLocale, rubyDateFormat } from '../foundations/config/locale';
import { rubyCircle, RubyIcon, type RubyIconData } from '../icons';
import { sampleRows, sampleText } from './placeholder';
import { RubyRelativeTimePipe, type RubyTimeInput } from './relative-time';

/**
 * - `badges`: raised round icon badges on the connector; the time sits under the text.
 * - `rail`: small dots on a thin connector; the time sits on the right.
 */
export type RubyTimelineLook = 'badges' | 'rail';

const FULL: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeStyle: 'short' };

/**
 * One dated event. Its content is the description.
 *
 *   <ruby-timeline-item [time]="pushedAt" [icon]="rubyGitBranch">Pushed to main</ruby-timeline-item>
 */
@Component({
  selector: 'ruby-timeline-item',
  imports: [RubyIcon, RubyRelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ruby-tl-item', role: 'listitem' },
  template: `
    <span
      class="ruby-tl-marker"
      aria-hidden="true"
    >
      @if (icon(); as i) {
        <ruby-icon [icon]="i" />
      }
    </span>
    <div class="ruby-tl-body"><ng-content /></div>
    @if (iso(); as timestamp) {
      <time
        class="ruby-tl-time"
        [attr.datetime]="timestamp"
        [title]="full()"
        >{{ time() | rubyRelativeTime }}</time
      >
    }
  `,
})
export class RubyTimelineItem {
  readonly time = input.required<RubyTimeInput>();
  readonly icon = input<RubyIconData>();

  private readonly locale = injectRubyLocale();
  private readonly date = computed(() => new Date(this.time()));
  protected readonly iso = computed(() =>
    Number.isFinite(this.date().getTime()) ? this.date().toISOString() : null,
  );
  protected readonly full = computed(() =>
    this.iso() === null ? '' : rubyDateFormat(this.locale(), FULL).format(this.date()),
  );
}

/**
 * A vertical list of dated events joined by a connector line. Items enter one after another the
 * first time the list scrolls into view.
 *
 *   <ruby-timeline [loading]="!events()">
 *     <ruby-timeline-item [time]="t" [icon]="rubyCheck">Deployed</ruby-timeline-item>
 *   </ruby-timeline>
 *
 * `loading` draws the events as skeleton bones, over sample events while there are none yet.
 */
@Component({
  selector: 'ruby-timeline',
  imports: [RubyTimelineItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    { directive: RubyStagger, inputs: ['rubyStaggerStep: step'] },
    {
      directive: RubyAutoSkeleton,
      inputs: [
        'rubySkeleton: loading',
        'rubySkeletonDelay',
        'rubySkeletonMinDuration',
        'rubySkeletonFrom',
      ],
    },
  ],
  host: { class: 'ruby-timeline', role: 'list', '[attr.data-look]': 'look()' },
  template: `
    <ng-content />
    @if (sampling()) {
      @for (i of samples; track i) {
        <ruby-timeline-item
          [time]="now"
          [icon]="sampleIcon"
          >{{ sample(i, 2) }}</ruby-timeline-item
        >
      }
    }
  `,
  styleUrl: './timeline.scss',
})
export class RubyTimeline {
  readonly look = input<RubyTimelineLook>('badges');

  private readonly items = contentChildren(RubyTimelineItem);
  private readonly skeleton = inject(RubyAutoSkeleton);
  /** Loading with no events yet: sample events lay the list out for the bones. */
  protected readonly sampling = computed(
    () => this.skeleton.loading() && this.items().length === 0,
  );
  protected readonly samples = sampleRows();
  protected readonly sample = sampleText;
  protected readonly sampleIcon = rubyCircle;
  protected readonly now = Date.now();
}

export const RubyTimelineImports = [RubyTimeline, RubyTimelineItem] as const;
