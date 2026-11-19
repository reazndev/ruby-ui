import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuAvatar, RuAvatarGroup, RuAvatarStatus } from '@ruby/ui';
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

      <sc-versions>
        <sc-version name="A" label="Inverted ring">
          <ru-avatar-group [total]="9" [size]="40">
            @for (p of people; track p.name) {
              <ru-avatar [name]="p.name" [src]="p.src" [size]="40" />
            }
          </ru-avatar-group>
        </sc-version>
        <sc-version name="B" label="Fan stack">
          <ru-avatar-group variant="fan" [total]="9" [size]="40">
            @for (p of people; track p.name) {
              <ru-avatar [name]="p.name" [src]="p.src" [size]="40" />
            }
          </ru-avatar-group>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [LAY_STYLES],
})
export class DispAvatarPage {
  protected readonly people: { name: string; src?: string; status: RuAvatarStatus }[] = [
    { name: 'Ada Lovelace', status: 'online' },
    { name: 'Linus Park', src: 'demo/pixel-orbs.jpg', status: 'away' },
    { name: 'Mia Chen', status: 'busy' },
    { name: 'Noor Haddad', src: 'demo/pixel-dunes.jpg', status: 'offline' },
    { name: 'Theo Grant', status: 'online' },
  ];
}
