import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RuIconButton } from '../actions/button';
import { RuRelativeTimePipe, RuTimeInput } from '../data/relative-time';
import { RuAvatar } from '../display/avatar';
import { RuAnimateHeight } from '../effects/animate-height';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RuInteractive } from '../foundations/interactions/interactive';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuIcon } from '../icons/icon';
import { ruBookmark, ruHeart, ruMessageCircle, ruSend } from '../icons/icons';
import { RuComment } from './comment';
import { RuLike } from './like';
import { RuStory } from './story';

let nextId = 0;

/** Two taps closer than this, in time (ms) and distance (px), are a double tap. */
const DOUBLE_TAP_MS = 320;
const DOUBLE_TAP_PX = 24;

/**
 * A feed post: the author on top, the media, a row of actions (like, comment, share, save), the
 * like count, a caption that folds after two lines, a few comments and a slot for a composer.
 * A double tap on the media likes it; a heart pops where the finger landed.
 *
 *   <ru-post author="Ada Lovelace" src="/ada.jpg" subtitle="Lisbon" [time]="p.at"
 *            [(liked)]="p.liked" [(likes)]="p.likes" [(saved)]="p.saved" [comments]="48"
 *            (comment)="focusComposer()" (openComments)="showAll()">
 *     <ru-image ruPostMedia src="/dunes.jpg" alt="Dunes at sunset" ratio="4/5" />
 *     <span ruPostCaption>Golden hour, again.</span>
 *     <ru-comment author="Linus Park" [likes]="null">So good</ru-comment>
 *     <div ruPostFooter>…composer…</div>
 *   </ru-post>
 *
 * With `story` set, the author's avatar wears a story ring and `(openStory)` fires on it with the
 * ring's button, so the story viewer can grow out of it.
 */
@Component({
  selector: 'ru-post',
  imports: [RuShape, RuLayer, RuAvatar, RuStory, RuLike, RuIconButton, RuIcon, RuSlidingNumber, RuRelativeTimePipe, RuAnimateHeight, RuInteractive],
  template: `
    <div class="ru-post-surface" ruShape ruLayer="1">
      <header class="ru-post-head">
        @if (story() === 'none') {
          <ru-avatar [name]="author()" [src]="src()" [size]="36" />
        } @else {
          <button
            #ring
            ruStory
            [name]="author()"
            [src]="src()"
            [size]="40"
            [seen]="story() === 'seen' ? 1 : 0"
            [close]="story() === 'close'"
            (click)="openStory.emit(ring)"
          ></button>
        }
        <div class="ru-post-who">
          <span class="ru-post-author" [id]="nameId">{{ author() }}</span>
          @if (subtitle()) {
            <span class="ru-post-sub">{{ subtitle() }}</span>
          }
        </div>
        <span class="ru-post-menu"><ng-content select="[ruPostMenu]" /></span>
      </header>

      <div class="ru-post-media" #media (pointerup)="onTap($event)">
        <ng-content select="[ruPostMedia]" />
        <span class="ru-post-hearts" aria-hidden="true">
          @for (h of hearts(); track h.id) {
            <span class="ru-post-heart" [style.left.px]="h.x" [style.top.px]="h.y" (animationend)="dropHeart(h.id)">
              <ru-icon [icon]="heart" />
            </span>
          }
        </span>
      </div>

      <div class="ru-post-actions">
        <button #like ruLike [liked]="liked()" (likedChange)="setLiked($event)" [label]="'Like post by ' + author()"></button>
        <button ruIconButton [icon]="commentIcon" aria-label="Comment" (click)="comment.emit()"></button>
        <button ruIconButton [icon]="shareIcon" aria-label="Share" (click)="share.emit()"></button>
        <span class="ru-post-spacer"></span>
        <button ruLike [icon]="saveIcon" tone="neutral" label="Save" [(liked)]="saved"></button>
      </div>

      <div class="ru-post-text">
        <p class="ru-post-likes">
          @if (likes() > 0) {
            <ru-sliding-number [value]="likes()" /> {{ likes() === 1 ? 'like' : 'likes' }}
          } @else {
            <span class="ru-post-quiet">Be the first to like this</span>
          }
        </p>
        <div class="ru-post-caption-wrap" ruAnimateHeight [hidden]="!hasCaption()">
          <p #caption class="ru-post-caption" [id]="captionId" [attr.data-open]="captionOpen() ? '' : null">
            <span class="ru-post-author">{{ author() }}</span> <ng-content select="[ruPostCaption]" />
          </p>
          @if (folds() && !captionOpen()) {
            <button type="button" class="ru-post-more" ruInteractive [attr.aria-controls]="captionId" aria-expanded="false" (click)="captionOpen.set(true)">more</button>
          }
        </div>
        @if (comments() > 0) {
          <button type="button" class="ru-post-link" ruInteractive (click)="openComments.emit()">
            View {{ comments() === 1 ? 'the comment' : 'all ' + comments().toLocaleString('en') + ' comments' }}
          </button>
        }
        @if (previews().length) {
          <div class="ru-post-comments"><ng-content select="ru-comment" /></div>
        }
        @if (time() !== undefined) {
          <time class="ru-post-time" [attr.datetime]="isoTime()">{{ time() | ruRelativeTime: 'long' }}</time>
        }
      </div>
      <ng-content select="[ruPostFooter]" />
    </div>
  `,
  host: {
    class: 'ru-post',
    role: 'article',
    '[attr.aria-labelledby]': 'nameId',
    '[attr.aria-describedby]': 'hasCaption() ? captionId : null',
  },
  styleUrl: './post.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuPost {
  readonly author = input.required<string>();
  /** Avatar photo; without it the author gets initials. */
  readonly src = input<string>();
  /** A line under the name: a place, "Sponsored", a song. */
  readonly subtitle = input<string>();
  readonly time = input<RuTimeInput>();
  /** The author's story: a ring around the avatar that opens it. */
  readonly story = input<'none' | 'unseen' | 'seen' | 'close'>('none');
  readonly liked = model(false);
  readonly likes = model(0);
  readonly saved = model(false);
  /** All comments; above 0 a "View all n comments" link shows. */
  readonly comments = input(0, { transform: numberAttribute });
  /** Double tap on the media likes the post. On by default. */
  readonly doubleTap = input(true, { transform: booleanAttribute });

  /** The comment button was pressed: focus a composer or open the comments. */
  readonly comment = output<void>();
  readonly share = output<void>();
  /** "View all n comments" was pressed. */
  readonly openComments = output<void>();
  /** The story ring was pressed; carries the ring's button for the viewer to grow out of. */
  readonly openStory = output<RuStory>();

  protected readonly heart = ruHeart;
  protected readonly commentIcon = ruMessageCircle;
  protected readonly shareIcon = ruSend;
  protected readonly saveIcon = ruBookmark;
  protected readonly nameId = `ru-post-${++nextId}`;
  protected readonly captionId = `ru-post-caption-${nextId}`;
  protected readonly hearts = signal<{ id: number; x: number; y: number }[]>([]);
  protected readonly captionOpen = signal(false);
  protected readonly folds = signal(false);
  protected readonly hasCaption = signal(false);
  protected readonly previews = contentChildren(RuComment);
  protected readonly isoTime = computed(() => {
    const t = this.time();
    return t === undefined ? null : new Date(t).toISOString();
  });

  private readonly likeButton = viewChild.required('like', { read: RuLike });
  private readonly caption = viewChild.required<ElementRef<HTMLElement>>('caption');
  private readonly media = viewChild.required<ElementRef<HTMLElement>>('media');
  private readonly motion = inject(RuMotion);
  private readonly destroy = inject(DestroyRef);
  private lastTap = { t: 0, x: 0, y: 0 };
  private heartId = 0;

  constructor() {
    // The caption folds after two lines; "more" shows only when the text is actually longer.
    afterNextRender(() => {
      const el = this.caption().nativeElement;
      const measure = () => {
        this.hasCaption.set(!!el.querySelector('[ruPostCaption]')?.textContent?.trim());
        if (!this.captionOpen()) this.folds.set(el.scrollHeight > el.clientHeight + 1);
      };
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      measure();
      this.destroy.onDestroy(() => observer.disconnect());
    });
  }

  /** Likes the post, as a double tap does, and plays the like button's pop. */
  like(): void {
    if (!this.liked()) this.setLiked(true);
    this.likeButton().pop();
  }

  protected setLiked(on: boolean): void {
    if (on === this.liked()) return;
    this.liked.set(on);
    this.likes.set(Math.max(0, this.likes() + (on ? 1 : -1)));
  }

  protected onTap(event: PointerEvent): void {
    if (!this.doubleTap() || event.button !== 0) return;
    // Taps on controls inside the media (carousel buttons, a mute toggle) are not likes.
    if ((event.target as HTMLElement).closest('button, a, input, [role="slider"]')) return;
    const { t, x, y } = this.lastTap;
    const now = event.timeStamp;
    if (now - t < DOUBLE_TAP_MS && Math.hypot(event.clientX - x, event.clientY - y) < DOUBLE_TAP_PX) {
      this.lastTap = { t: 0, x: 0, y: 0 };
      this.like();
      const box = this.media().nativeElement.getBoundingClientRect();
      if (this.motion.ms(RU_DURATION.morph)) {
        this.hearts.update((list) => [...list, { id: ++this.heartId, x: event.clientX - box.left, y: event.clientY - box.top }]);
      }
      return;
    }
    this.lastTap = { t: now, x: event.clientX, y: event.clientY };
  }

  protected dropHeart(id: number): void {
    this.hearts.update((list) => list.filter((h) => h.id !== id));
  }
}
