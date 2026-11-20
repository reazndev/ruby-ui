import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuRoster, RuRosterPerson } from '@ruby/ui';
import { SIG_IMPORTS } from '../sig-shared/sig';

@Component({
  selector: 'sc-sig-roster-page',
  imports: [SIG_IMPORTS, RuRoster],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Hover roster" lede="Avatars that answer the pointer.">
      <sc-versions>
        <sc-version name="Display name" label="variant=display, default">
          <ru-roster id="roster-c" [people]="team.slice(0, 5)" label="Team" />
        </sc-version>
        <sc-version name="Tray" label="variant=tray">
          <ru-roster id="roster-a" [people]="team" variant="tray" label="Design" />
        </sc-version>
        <sc-version name="Fan stack" label="variant=stack">
          <ru-roster id="roster-b" [people]="team" variant="stack" label="Design" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class SigRosterPage {
  protected readonly team: RuRosterPerson[] = [
    { name: 'Mara Quist' },
    { name: 'Theo Lind' },
    { name: 'Ines Okafor' },
    { name: 'Jun Park' },
    { name: 'Rhea Solano' },
    { name: 'Ezra Bell' },
  ];
}
