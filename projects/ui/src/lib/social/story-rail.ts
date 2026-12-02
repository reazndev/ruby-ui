import {
  ChangeDetectionStrategy,
  Component,
  ViewContainerRef,
  ViewEncapsulation,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { NgpRovingFocusGroup, NgpRovingFocusItem } from 'ng-primitives/roving-focus';
import { RuScrollFade } from '../layout/scroll-fade';
import { RuStoryUser, RuStorySeen } from './kinds';
import { RuStory } from './story';
import { RuStories } from './story-viewer';

/**
 * A row of story rings that scrolls sideways. A ring opens the story viewer, which grows out of
 * it, plays that person's stories and moves on to the next person's. Rings turn gray as stories
 * are seen; `(seen)` reports each one so you can store it.
 *
 *   <ru-story-rail [users]="people" (seen)="markSeen($event)" aria-label="Stories">
 *     <button ruStory name="You" add named (click)="newStory()"></button>
 *   </ru-story-rail>
 *
 * Content inside goes first, before the rings: your own story or an add button.
 */
@Component({
  selector: 'ru-story-rail',
  imports: [RuStory, RuScrollFade, NgpRovingFocusGroup, NgpRovingFocusItem],
  template: `
    <div class="ru-story-rail-track" ruScrollFade="x">
      <ng-content />
      <div class="ru-story-rail-list" role="list" ngpRovingFocusGroup ngpRovingFocusGroupOrientation="horizontal">
        @for (u of users(); track u.id; let i = $index) {
          <div role="listitem" class="ru-story-rail-item">
            <button
              ruStory
              ngpRovingFocusItem
              named
              [name]="u.name"
              [src]="u.avatar"
              [size]="size()"
              [total]="u.items.length"
              [seen]="seenOf(u)"
              [close]="!!u.close"
              (click)="open(i)"
            ></button>
          </div>
        }
      </div>
    </div>
  `,
  host: { class: 'ru-story-rail', role: 'region' },
  styleUrl: './story-rail.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuStoryRail {
  readonly users = input<readonly RuStoryUser[]>([]);
  /** Ring size in px. */
  readonly size = input(64, { transform: numberAttribute });

  /** A story was shown for the first time. */
  readonly seen = output<RuStorySeen>();
  /** The viewer opened, on the person at this index. */
  readonly opened = output<number>();
  readonly closed = output<void>();

  private readonly stories = inject(RuStories);
  private readonly vcr = inject(ViewContainerRef);
  private readonly rings = viewChildren(RuStory);
  /** Seen counts from this session, above what `users` says. */
  private readonly local = signal<Readonly<Record<string, number>>>({});

  protected seenOf(u: RuStoryUser): number {
    return Math.max(u.seen ?? 0, this.local()[u.id] ?? 0);
  }

  /** Opens the viewer on the person at `index`. */
  open(index: number): void {
    const users = this.users().map((u) => ({ ...u, seen: this.seenOf(u) }));
    this.opened.emit(index);
    this.stories.open({
      users,
      start: index,
      viewContainerRef: this.vcr,
      origin: (i) => {
        const ring = this.rings()[i]?.el ?? null;
        // Bring the ring into view first, so the viewer lands back in it.
        ring?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        return ring;
      },
      seen: (s) => {
        this.local.update((m) => ({ ...m, [s.user.id]: Math.max(m[s.user.id] ?? 0, s.index + 1) }));
        this.seen.emit(s);
      },
      closed: () => this.closed.emit(),
    });
  }
}
