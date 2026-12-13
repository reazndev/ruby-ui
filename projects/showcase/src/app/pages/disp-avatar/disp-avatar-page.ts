import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyAvatar, RubyAvatarGroup, RubyAvatarPerson, RubyAvatarStatus } from '@reazndev/ruby-ui/display';
import { TEAM } from '../demo-people';
import { DISP_IMPORTS, DISP_STYLES } from '../disp-shared/disp';

const PHOTOS: Record<number, string> = { 1: 'demo/pixel-orbs.jpg', 3: 'demo/pixel-dunes.jpg' };
const CREW: RubyAvatarPerson[] = TEAM.slice(0, 12).map(({ name }, i) => ({ name, src: PHOTOS[i] }));
const STATUSES: RubyAvatarStatus[] = ['online', 'away', 'busy', 'offline', 'online'];

@Component({
  selector: 'sc-disp-avatar-page',
  imports: [DISP_IMPORTS, RubyAvatar, RubyAvatarGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Avatar" lede="Picture or initials; the status dot sits in a cut-out.">
      <sc-section title="Avatar">
        @for (p of people; track p.name) {
          <ruby-avatar [name]="p.name" [src]="p.src" [status]="p.status" [size]="44" />
        }
        @for (p of people.slice(0, 3); track p.name) {
          <ruby-avatar [name]="p.name" [src]="p.src" [status]="p.status" shape="square" [size]="44" />
        }
      </sc-section>

      <sc-section title="Sizes">
        @for (s of sizes; track s) {
          <ruby-avatar [name]="people[2].name" status="online" [size]="s" />
        }
      </sc-section>

      <sc-section title="Group: hover or tab in to fan out">
        <div class="controls">
          <label class="ctrl">
            <span>People</span>
            <ruby-segmented [value]="count()" (valueChange)="count.set($event ?? 5)" aria-label="People">
              @for (n of counts; track n) {
                <button [rubyToggle]="n">{{ n }}</button>
              }
            </ruby-segmented>
          </label>
          <label class="ctrl">
            <span>Size</span>
            <ruby-segmented [value]="size()" (valueChange)="size.set($event ?? 40)" aria-label="Size">
              @for (s of groupSizes; track s) {
                <button [rubyToggle]="s">{{ s }}</button>
              }
            </ruby-segmented>
          </label>
          <ruby-switch [checked]="more()" (checkedChange)="more.set($event)">More count</ruby-switch>
        </div>
        <div class="stack">
          <div class="groups">
            <ruby-avatar-group [people]="shown()" [total]="more() ? shown().length + 8 : 0" [size]="size()" />
            <ruby-avatar-group [people]="crew.slice(0, 2)" [size]="32" />
            <ruby-avatar-group [people]="crew" [total]="40" [size]="28" />
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [DISP_STYLES, `.groups { display: grid; justify-items: start; gap: 48px; width: 100%; padding-top: 36px; }`],
})
export class DispAvatarPage {
  protected readonly people = STATUSES.map((status, i) => ({ ...CREW[i], status }));
  protected readonly crew = CREW;
  protected readonly sizes = [24, 32, 40, 56, 72];
  protected readonly counts = [2, 5, 12];
  protected readonly groupSizes = [24, 32, 40, 56];
  protected readonly count = signal(5);
  protected readonly size = signal(40);
  protected readonly more = signal(true);
  protected readonly shown = computed(() => CREW.slice(0, this.count()));
}
