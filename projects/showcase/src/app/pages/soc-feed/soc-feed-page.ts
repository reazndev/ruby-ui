import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RuImage, RuPost, RuStories, RuStory, RuStoryRail } from '@reazndev/ruby-ui';
import { HOUR, MIN, PHOTOS, SOC_IMPORTS, SOC_STYLES, STORY_USERS, ago } from '../soc-shared/social';

const FEED = [
  { id: 'p1', user: 0, photo: PHOTOS.c4, alt: 'Warm gradient over soft hills', ratio: '4/5', caption: 'Soft hills, warm light.', at: 50 * MIN, likes: 312, comments: 14 },
  { id: 'p2', user: 1, photo: PHOTOS.wide3, alt: 'Shore at noon', ratio: '16/10', caption: 'Lunch break by the water. Nobody else around.', at: 3 * HOUR, likes: 48, comments: 2 },
  { id: 'p3', user: 3, photo: PHOTOS.orbs, alt: 'Glowing orbs', ratio: '1', caption: 'Orbs, again.', at: 6 * HOUR, likes: 2210, comments: 130 },
];

@Component({
  selector: 'sc-soc-feed-page',
  imports: [SOC_IMPORTS, RuStoryRail, RuStory, RuPost, RuImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Feed" lede="Stories on top, posts below. The post's ring and the rail's ring open the same viewer.">
      <div class="feed">
        <ru-story-rail [users]="users" aria-label="Stories">
          <button ruStory name="Your story" [src]="me" [total]="0" add named></button>
        </ru-story-rail>
        @for (p of feed; track p.id) {
          <ru-post
            [author]="users[p.user].name"
            [src]="users[p.user].avatar"
            [story]="users[p.user].close ? 'close' : 'unseen'"
            [time]="ago(p.at)"
            [likes]="p.likes"
            [comments]="p.comments"
            (openStory)="open(p.user, $event)"
          >
            <ru-image ruPostMedia [src]="p.photo" [alt]="p.alt" [ratio]="p.ratio" />
            <span ruPostCaption>{{ p.caption }}</span>
          </ru-post>
        }
      </div>
    </sc-page>
  `,
  styles: [SOC_STYLES, `.feed { display: grid; gap: 24px; width: 100%; max-width: 470px; }`],
})
export class SocFeedPage {
  protected readonly users = STORY_USERS;
  protected readonly feed = FEED;
  protected readonly me = PHOTOS.c6;
  protected readonly ago = ago;
  private readonly stories = inject(RuStories);

  protected open(user: number, ring: RuStory): void {
    this.stories.open({ users: STORY_USERS, start: user, origin: (i) => (i === user ? ring.el : null) });
  }
}
