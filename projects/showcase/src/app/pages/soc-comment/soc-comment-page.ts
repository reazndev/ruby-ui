import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_MENU, RuComment, RuField, RuInput, ruFlag, ruLink, ruMoreHorizontal } from '@reazndev/ruby-ui';
import { COMMENTS, DemoComment, MIN, PHOTOS, SOC_IMPORTS, SOC_STYLES, ago } from '../soc-shared/social';

const EXTRA: Omit<DemoComment, 'id'>[] = [
  { author: 'Mara Ruiz', text: 'Agree, the gradient is so clean.', at: 50 * MIN, likes: 2 },
  { author: 'Yuki Mori', text: 'Is there a wallpaper size?', at: 30 * MIN, likes: 0 },
  { author: 'Ravi Shah', text: '+1 for a print.', at: 10 * MIN, likes: 4 },
];

@Component({
  selector: 'sc-soc-comment-page',
  imports: [SOC_IMPORTS, RuComment, RuField, RuInput, RU_MENU],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Comment" lede="Avatar, name, time and text, with like and reply. Replies hang off a thread line.">
      <sc-section title="Thread: like, reply, load more replies, hide them">
        <div class="thread">
          @for (c of comments(); track c.id) {
            <ru-comment
              [author]="c.author"
              [src]="c.src"
              [time]="ago(c.at)"
              [badge]="c.badge"
              [liked]="!!c.liked"
              [likes]="c.likes"
              [replies]="(c.replies?.length ?? 0) + (c.more ?? 0)"
              (reply)="replyTo(c.author)"
              (loadReplies)="loadMore(c.id)"
            >
              {{ c.text }}
              <button ruCommentMenu ruIconButton size="sm" [icon]="more" aria-label="Comment options" [ruMenuTrigger]="menu"></button>
              @for (r of c.replies ?? []; track r.id) {
                <ru-comment [author]="r.author" [src]="r.src" [time]="ago(r.at)" [badge]="r.badge" [likes]="r.likes" (reply)="replyTo(r.author)">{{ r.text }}</ru-comment>
              }
            </ru-comment>
          }
          @for (p of pending(); track $index) {
            <ru-comment author="You" [src]="me" [time]="now" pending>{{ p }}</ru-comment>
          }
          <form class="composer" (submit)="$event.preventDefault(); send(box.value); box.value = ''">
            <ru-field>
              <input #box ruInput [placeholder]="replying() ? 'Reply to ' + replying() + '…' : 'Add a comment…'" aria-label="Comment" />
              <button ruButton type="submit" variant="ghost" size="sm">Post</button>
            </ru-field>
          </form>
        </div>
      </sc-section>

      <sc-section title="States">
        <div class="thread">
          <ru-comment author="Ada Lovelace" [time]="ago(2 * min)" badge="Creator" [likes]="1280" [liked]="true">A badge after the name, and a liked comment.</ru-comment>
          <ru-comment author="Linus Park" [src]="photos.orbs" [time]="ago(90 * min)" edited [likes]="null">Edited, with no like count.</ru-comment>
          <ru-comment author="You" [src]="me" [time]="now" pending>Still sending, so no actions yet.</ru-comment>
          <ru-comment author="Noor Haddad" [time]="ago(3 * min)" [likes]="0" [replies]="12">Replies exist but none are loaded yet.</ru-comment>
        </div>
      </sc-section>
    </sc-page>

    <ng-template #menu>
      <ru-menu>
        <button ruMenuItem><ru-icon [icon]="linkIcon" />Copy link</button>
        <button ruMenuItem danger><ru-icon [icon]="flag" />Report</button>
      </ru-menu>
    </ng-template>
  `,
  styles: [
    SOC_STYLES,
    `
      .thread { display: grid; gap: 20px; width: 100%; max-width: 520px; }
      .composer { margin-top: 4px; }
    `,
  ],
})
export class SocCommentPage {
  protected readonly comments = signal(COMMENTS.map((c) => ({ ...c, replies: [...(c.replies ?? [])] })));
  protected readonly pending = signal<string[]>([]);
  protected readonly replying = signal<string | null>(null);
  protected readonly more = ruMoreHorizontal;
  protected readonly linkIcon = ruLink;
  protected readonly flag = ruFlag;
  protected readonly photos = PHOTOS;
  protected readonly me = PHOTOS.c6;
  protected readonly min = MIN;
  protected readonly now = Date.now();
  protected readonly ago = ago;

  protected replyTo(author: string): void {
    this.replying.set(author);
  }

  protected loadMore(id: string): void {
    this.comments.update((list) =>
      list.map((c) => {
        if (c.id !== id || !c.more) return c;
        const next = EXTRA.slice(0, c.more).map((e, i) => ({ ...e, id: `${id}-x${i}` }));
        return { ...c, replies: [...c.replies, ...next], more: 0 };
      }),
    );
  }

  protected send(text: string): void {
    if (!text.trim()) return;
    this.pending.update((p) => [...p, text.trim()]);
    this.replying.set(null);
  }
}
