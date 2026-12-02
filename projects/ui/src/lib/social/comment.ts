import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
} from '@angular/core';
import { RuButton } from '../actions/button';
import { RuRelativeTimePipe, RuTimeInput } from '../data/relative-time';
import { RuAvatar } from '../display/avatar';
import { RuAnimateHeight } from '../effects/animate-height';
import { RuLike } from './like';

let nextId = 0;

/** The elbow from the thread line into a reply: a straight drop that bends with an eased curve. */
const ELBOW = 'M1 0V2C1 9 4.5 12 11.5 12H40';

/**
 * One comment: avatar, name, time, the text, and a row with like and reply. Replies are
 * `ru-comment`s inside it; a thread line runs from the avatar down into each of them. When more
 * replies exist than are loaded, a "View n more replies" button asks for them.
 *
 *   <ru-comment author="Ada Lovelace" src="/ada.jpg" [time]="c.at" [(liked)]="c.liked" [(likes)]="c.likes"
 *               [replies]="c.replyCount" (reply)="replyTo(c)" (loadReplies)="load(c)">
 *     Lovely light in this one.
 *     <ru-comment author="Linus Park" [time]="r.at">Thanks!</ru-comment>
 *   </ru-comment>
 *
 * Put a menu trigger in `[ruCommentMenu]`; it shows on hover and focus.
 */
@Component({
  selector: 'ru-comment',
  imports: [RuAvatar, RuLike, RuButton, RuRelativeTimePipe, RuAnimateHeight],
  template: `
    <div class="ru-comment-side"><ru-avatar [name]="author()" [src]="src()" [size]="avatarSize()" /></div>
    <div class="ru-comment-main">
      <div class="ru-comment-head" [id]="headId">
        <span class="ru-comment-author">{{ author() }}</span>
        @if (badge()) {
          <span class="ru-comment-badge">{{ badge() }}</span>
        }
        @if (time() !== undefined) {
          <time class="ru-comment-time" [attr.datetime]="isoTime()">{{ time() | ruRelativeTime }}</time>
        }
        @if (edited()) {
          <span class="ru-comment-time">edited</span>
        }
        <span class="ru-comment-menu"><ng-content select="[ruCommentMenu]" /></span>
      </div>
      <div class="ru-comment-body"><ng-content /></div>
      <div class="ru-comment-foot">
        @if (pending()) {
          <span class="ru-comment-pending">Sending…</span>
        } @else {
          <button ruLike size="sm" [(liked)]="liked" [(count)]="likes" [label]="'Like comment by ' + author()"></button>
          <button ruButton variant="ghost" size="sm" class="ru-comment-act" (click)="reply.emit()">Reply</button>
          @if (loaded().length) {
            <button ruButton variant="ghost" size="sm" class="ru-comment-act" [attr.aria-expanded]="expanded()" [attr.aria-controls]="repliesId" (click)="expanded.set(!expanded())">
              {{ expanded() ? 'Hide replies' : 'Show ' + loaded().length + (loaded().length === 1 ? ' reply' : ' replies') }}
            </button>
          }
        }
      </div>
    </div>
    <div class="ru-comment-thread" ruAnimateHeight>
      @if (expanded() || !loaded().length) {
        <div class="ru-comment-replies" role="list" [id]="repliesId" [attr.aria-label]="'Replies to ' + author()">
            <ng-content select="ru-comment" />
            @if (more() > 0) {
              <div class="ru-comment-more" role="listitem">
                <svg class="ru-comment-elbow" aria-hidden="true"><path [attr.d]="elbow" /></svg>
                <button ruButton variant="ghost" size="sm" class="ru-comment-act" (click)="loadReplies.emit()">
                  View {{ more() }} more {{ more() === 1 ? 'reply' : 'replies' }}
                </button>
              </div>
            }
          </div>
        }
    </div>
    @if (parent) {
      <svg class="ru-comment-elbow" aria-hidden="true"><path [attr.d]="elbow" /></svg>
    }
  `,
  host: {
    class: 'ru-comment',
    '[attr.role]': 'parent ? "listitem" : "article"',
    '[attr.aria-labelledby]': 'headId',
    '[attr.data-nested]': 'parent ? "" : null',
    '[attr.data-pending]': 'pending() ? "" : null',
    '[attr.data-threaded]': 'threaded() ? "" : null',
    '[style.--c-avatar.px]': 'avatarSize()',
  },
  styleUrl: './comment.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuComment {
  readonly author = input.required<string>();
  /** Avatar photo; without it the author gets initials. */
  readonly src = input<string>();
  readonly time = input<RuTimeInput>();
  /** A short tag after the name, such as "Author" or "Creator". */
  readonly badge = input<string>();
  readonly edited = input(false, { transform: booleanAttribute });
  /** Still sending: faded, with no actions. */
  readonly pending = input(false, { transform: booleanAttribute });
  readonly liked = model(false);
  /** Like count; `null` hides the number. */
  readonly likes = model<number | null>(0);
  /** All replies, loaded or not. Above the number of nested comments, a "View n more" button shows. */
  readonly replies = input(0, { transform: numberAttribute });
  /** Replies are shown. The "Hide replies" button toggles it. */
  readonly expanded = model(true);

  /** The Reply button was pressed. */
  readonly reply = output<void>();
  /** "View n more replies" was pressed: load them and nest them inside. */
  readonly loadReplies = output<void>();

  protected readonly parent = inject(forwardRef(() => RuComment), { optional: true, skipSelf: true });
  protected readonly elbow = ELBOW;
  protected readonly headId = `ru-comment-${++nextId}`;
  protected readonly repliesId = `ru-comment-replies-${nextId}`;
  protected readonly loaded = contentChildren(forwardRef(() => RuComment));
  protected readonly more = computed(() => Math.max(0, this.replies() - this.loaded().length));
  protected readonly threaded = computed(() => (this.expanded() || !this.loaded().length) && (this.loaded().length > 0 || this.more() > 0));
  protected readonly avatarSize = computed(() => (this.parent ? 24 : 32));
  protected readonly isoTime = computed(() => {
    const t = this.time();
    return t === undefined ? null : new Date(t).toISOString();
  });
}
