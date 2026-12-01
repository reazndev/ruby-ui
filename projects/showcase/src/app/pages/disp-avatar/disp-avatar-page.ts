import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuAvatar, RuAvatarGroup, RuAvatarPerson, RuAvatarStatus } from '@reazndev/ruby-ui';
import { DISP_IMPORTS, DISP_STYLES } from '../disp-shared/disp';

const NAMES = [
  'Ada Lovelace',
  'Linus Park',
  'Mia Chen',
  'Noor Haddad',
  'Theo Grant',
  'Mara Ruiz',
  'Ian Okafor',
  'Lena Brandt',
  'Tomás Vidal',
  'Sam Ortiz',
  'Yuki Mori',
  'Ravi Shah',
];
const PHOTOS: Record<string, string> = { 'Linus Park': 'demo/pixel-orbs.jpg', 'Noor Haddad': 'demo/pixel-dunes.jpg' };
const CREW: RuAvatarPerson[] = NAMES.map((name) => ({ name, src: PHOTOS[name] }));

@Component({
  selector: 'sc-disp-avatar-page',
  imports: [DISP_IMPORTS, RuAvatar, RuAvatarGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Avatar" lede="Picture or initials; the status dot sits in a cut-out.">
      <sc-section title="Avatar">
        @for (p of people; track p.name) {
          <ru-avatar [name]="p.name" [src]="p.src" [status]="p.status" [size]="44" />
        }
        @for (p of people.slice(0, 3); track p.name) {
          <ru-avatar [name]="p.name" [src]="p.src" [status]="p.status" shape="square" [size]="44" />
        }
      </sc-section>

      <sc-section title="Sizes">
        @for (s of sizes; track s) {
          <ru-avatar name="Mia Chen" status="online" [size]="s" />
        }
      </sc-section>

      <sc-section title="Group: hover or tab in to fan out">
        <div class="stack">
          <div class="controls">
            <label class="ctrl">
              <span>People</span>
              <ru-segmented [value]="count()" (valueChange)="count.set($event ?? 5)" aria-label="People">
                @for (n of counts; track n) {
                  <button [ruToggle]="n">{{ n }}</button>
                }
              </ru-segmented>
            </label>
            <label class="ctrl">
              <span>Size</span>
              <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 40)" aria-label="Size">
                @for (s of groupSizes; track s) {
                  <button [ruToggle]="s">{{ s }}</button>
                }
              </ru-segmented>
            </label>
            <ru-switch [checked]="more()" (checkedChange)="more.set($event)">More count</ru-switch>
          </div>
          <div class="groups">
            <ru-avatar-group [people]="shown()" [total]="more() ? shown().length + 8 : 0" [size]="size()" />
            <ru-avatar-group [people]="crew.slice(0, 2)" [size]="32" />
            <ru-avatar-group [people]="crew" [total]="40" [size]="28" />
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [DISP_STYLES, `.groups { display: grid; justify-items: start; gap: 48px; width: 100%; padding-top: 36px; }`],
})
export class DispAvatarPage {
  protected readonly people: (RuAvatarPerson & { status: RuAvatarStatus })[] = [
    { name: 'Ada Lovelace', status: 'online' },
    { name: 'Linus Park', src: PHOTOS['Linus Park'], status: 'away' },
    { name: 'Mia Chen', status: 'busy' },
    { name: 'Noor Haddad', src: PHOTOS['Noor Haddad'], status: 'offline' },
    { name: 'Theo Grant', status: 'online' },
  ];
  protected readonly crew = CREW;
  protected readonly sizes = [24, 32, 40, 56, 72];
  protected readonly counts = [2, 5, 12];
  protected readonly groupSizes = [24, 32, 40, 56];
  protected readonly count = signal(5);
  protected readonly size = signal(40);
  protected readonly more = signal(true);
  protected readonly shown = computed(() => CREW.slice(0, this.count()));
}
