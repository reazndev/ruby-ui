import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  RU_MENU,
  RuCarousel,
  RuComment,
  RuField,
  RuImage,
  RuInput,
  RuPost,
  RuSlide,
  RuStories,
  RuStory,
  ruFlag,
  ruLink,
  ruMoreHorizontal,
} from '@reazndev/ruby-ui';
import { HOUR, MIN, PHOTOS, SOC_IMPORTS, SOC_STYLES, STORY_USERS, ago } from '../soc-shared/social';

@Component({
  selector: 'sc-soc-post-page',
  imports: [SOC_IMPORTS, RuPost, RuImage, RuCarousel, RuSlide, RuComment, RuField, RuInput, RU_MENU],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Post" lede="A feed card: author, media, actions, likes, caption and a few comments. Double tap the photo to like it.">
      <sc-section title="Photo, with a story ring on the author and a composer">
        <ru-post
          class="post"
          author="Mia Chen"
          [src]="photos.c2"
          subtitle="Lisbon, Portugal"
          story="unseen"
          [time]="ago(2 * hour)"
          [likes]="1204"
          [comments]="48"
          (openStory)="openStory($event)"
          (comment)="box.focus()"
        >
          <button ruPostMenu ruIconButton [icon]="more" aria-label="Post options" [ruMenuTrigger]="menu"></button>
          <ru-image ruPostMedia [src]="photos.dunes" alt="Pixel dunes at dusk" ratio="4/5" />
          <span ruPostCaption>
            Golden hour over the dunes, drawn one pixel at a time. The palette came from a photo I took last spring,
            squeezed down to sixteen colors. <a href="#" (click)="$event.preventDefault()">#pixelart</a>
            <a href="#" (click)="$event.preventDefault()">#dunes</a>
          </span>
          <ru-comment author="Linus Park" [src]="photos.orbs" [time]="ago(40 * min)" [likes]="12">The light on the left dune is unreal.</ru-comment>
          <ru-comment author="Noor Haddad" [time]="ago(8 * min)" [likes]="2">Saving this one.</ru-comment>
          <form ruPostFooter (submit)="$event.preventDefault(); box.value = ''">
            <ru-field>
              <input #box ruInput placeholder="Add a comment…" aria-label="Add a comment" />
              <button ruButton type="submit" variant="ghost" size="sm">Post</button>
            </ru-field>
          </form>
        </ru-post>
      </sc-section>

      <sc-section title="Carousel, saved, no comments yet">
        <ru-post class="post" author="Theo Grant" [src]="photos.ring" subtitle="Sponsored" [time]="ago(5 * hour)" [likes]="86" [saved]="true">
          <ru-carousel ruPostMedia label="Theo's photos">
            <ru-image ruSlide [src]="photos.c4" alt="Warm gradient over soft hills" ratio="1" />
            <ru-image ruSlide [src]="photos.c6" alt="Light leaking through a window" ratio="1" />
            <ru-image ruSlide [src]="photos.c1" alt="Cover art in blue" ratio="1" />
          </ru-carousel>
          <span ruPostCaption>Three covers from the new set.</span>
        </ru-post>
      </sc-section>

      <sc-section title="No likes yet, short caption, seen story">
        <ru-post class="post" author="Ian Okafor" [src]="photos.dunes" story="seen" [time]="ago(3 * min)" [likes]="0" (openStory)="openStory($event)">
          <ru-image ruPostMedia [src]="photos.wide6" alt="A wide street at night" ratio="16/10" />
          <span ruPostCaption>Night walk.</span>
        </ru-post>
      </sc-section>
    </sc-page>

    <ng-template #menu>
      <ru-menu>
        <button ruMenuItem><ru-icon [icon]="linkIcon" />Copy link</button>
        <button ruMenuItem danger><ru-icon [icon]="flag" />Report</button>
      </ru-menu>
    </ng-template>
  `,
  styles: [SOC_STYLES, `.post { width: 100%; max-width: 440px; }`],
})
export class SocPostPage {
  protected readonly photos = PHOTOS;
  protected readonly more = ruMoreHorizontal;
  protected readonly linkIcon = ruLink;
  protected readonly flag = ruFlag;
  protected readonly hour = HOUR;
  protected readonly min = MIN;
  protected readonly ago = ago;
  private readonly stories = inject(RuStories);

  protected openStory(ring: RuStory): void {
    this.stories.open({ users: [STORY_USERS[0]], origin: () => ring.el });
  }
}
