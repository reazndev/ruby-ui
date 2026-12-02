import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RuSegmented, RuStories, RuStory, RuStoryRail, RuStorySeen, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
import { PHOTOS, SOC_IMPORTS, SOC_STYLES, STORY_USERS } from '../soc-shared/social';

@Component({
  selector: 'sc-soc-story-page',
  imports: [SOC_IMPORTS, RuStory, RuStoryRail, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Story" lede="A ring around an avatar that says there is something new. Press one: the viewer grows out of it.">
      <sc-section title="Rail: press a ring, tap the sides to step, hold to pause, swipe down to close">
        <div class="stack">
          <ru-story-rail class="rail" [users]="users" (seen)="onSeen($event)" aria-label="Stories">
            <button ruStory name="Your story" [src]="me" [total]="0" add named (click)="added.set(added() + 1)"></button>
          </ru-story-rail>
          <p class="s" aria-live="polite">{{ log() }}</p>
        </div>
      </sc-section>

      <sc-section title="States">
        <div class="states">
          <figure><button ruStory name="Mia Chen" [src]="photos.c2" [size]="72"></button><figcaption>New</figcaption></figure>
          <figure><button ruStory name="Noor Haddad" [total]="4" [seen]="2" [size]="72"></button><figcaption>4 stories, 2 seen</figcaption></figure>
          <figure><button ruStory name="Theo Grant" [src]="photos.ring" [seen]="1" [size]="72"></button><figcaption>Seen</figcaption></figure>
          <figure><button ruStory name="Linus Park" [src]="photos.orbs" close [size]="72"></button><figcaption>Close friends</figcaption></figure>
          <figure><button ruStory name="Your story" [src]="me" [total]="0" add [size]="72"></button><figcaption>Add</figcaption></figure>
          <figure><button ruStory name="Yuki Mori" [total]="3" [loading]="loading()" [size]="72" (click)="loading.set(!loading())"></button><figcaption>Loading (press)</figcaption></figure>
          <figure><button ruStory name="Ravi Shah" disabled [size]="72"></button><figcaption>Disabled</figcaption></figure>
        </div>
      </sc-section>

      <sc-section title="Seen arcs turn gray one by one">
        <div class="stack">
          <div class="controls">
            <label class="ctrl">
              <span>Seen</span>
              <ru-segmented [value]="seen()" (valueChange)="seen.set($event ?? 0)" aria-label="Seen">
                @for (n of [0, 1, 2, 3, 4, 5]; track n) {
                  <button [ruToggle]="n">{{ n }}</button>
                }
              </ru-segmented>
            </label>
            <ru-switch [checked]="close()" (checkedChange)="close.set($event)">Close friends</ru-switch>
          </div>
          <div class="row big">
            <button ruStory name="Mia Chen" [src]="photos.c2" [total]="5" [seen]="seen()" [close]="close()" [size]="96" named (click)="openOne($any($event.currentTarget))"></button>
          </div>
        </div>
      </sc-section>

      <sc-section title="Sizes">
        @for (s of sizes; track s) {
          <button ruStory name="Mia Chen" [src]="photos.c2" [total]="3" [seen]="1" [size]="s"></button>
        }
      </sc-section>
    </sc-page>
  `,
  styles: [
    SOC_STYLES,
    `
      .rail { width: 100%; max-width: 640px; }
      .states { display: flex; flex-wrap: wrap; gap: 28px; }
      figure { margin: 0; display: grid; justify-items: center; gap: 10px; }
      figcaption { font-size: 12px; color: var(--fg-3); }
      .stack { display: grid; gap: 16px; width: 100%; }
      .ctrl { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--fg-2); }
      .controls { align-items: center; gap: 12px 20px; }
      .big { padding: 8px 0; }
    `,
  ],
})
export class SocStoryPage {
  protected readonly users = STORY_USERS;
  protected readonly photos = PHOTOS;
  protected readonly me = PHOTOS.c6;
  protected readonly sizes = [40, 56, 64, 80, 96];
  protected readonly seen = signal(2);
  protected readonly close = signal(false);
  protected readonly loading = signal(true);
  protected readonly added = signal(0);
  protected readonly log = signal('Seen stories show up here.');
  private readonly stories = inject(RuStories);

  protected onSeen(s: RuStorySeen): void {
    this.log.set(`Seen: ${s.user.name}, story ${s.index + 1} of ${s.user.items.length}`);
  }

  /** A ring of your own, opened with the service. */
  protected openOne(ring: HTMLElement): void {
    const user = { ...STORY_USERS[0], seen: Math.min(this.seen(), 2) };
    this.stories.open({ users: [user], origin: () => ring, seen: (s) => this.seen.set(Math.max(this.seen(), s.index + 1)) });
  }
}
