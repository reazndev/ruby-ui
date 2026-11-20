import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuAvatar, RuAvatarGroup, RuAvatarPerson, RuAvatarStatus } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-avatar-page',
  imports: [LAY_IMPORTS, RuAvatar, RuAvatarGroup],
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
        @for (s of [24, 32, 40, 56, 72]; track s) {
          <ru-avatar name="Mia Chen" status="online" [size]="s" />
        }
      </sc-section>

      <sc-section title="Group: hover or tab in to fan out">
        <div class="groups">
          <ru-avatar-group [people]="crew" [total]="9" [size]="40" />
          <ru-avatar-group [people]="crew.slice(0, 3)" [size]="28" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.groups { display: grid; justify-items: start; gap: 48px; padding-top: 36px; }`],
})
export class DispAvatarPage {
  protected readonly people: (RuAvatarPerson & { status: RuAvatarStatus })[] = [
    { name: 'Ada Lovelace', status: 'online' },
    { name: 'Linus Park', src: 'demo/pixel-orbs.jpg', status: 'away' },
    { name: 'Mia Chen', status: 'busy' },
    { name: 'Noor Haddad', src: 'demo/pixel-dunes.jpg', status: 'offline' },
    { name: 'Theo Grant', status: 'online' },
  ];
  protected readonly crew: RuAvatarPerson[] = this.people.map(({ name, src }) => ({ name, src }));
}
