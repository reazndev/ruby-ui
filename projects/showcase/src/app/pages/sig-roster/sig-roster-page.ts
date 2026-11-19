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
        <sc-version name="A" label="Tray">
          <ru-roster id="roster-a" [people]="team" variant="tray" label="Design" />
        </sc-version>
        <sc-version name="B" label="Fan stack">
          <ru-roster id="roster-b" [people]="team" variant="stack" label="Design" />
        </sc-version>
        <sc-version name="C" label="Display name">
          <ru-roster id="roster-c" [people]="team.slice(0, 5)" variant="display" label="Team" />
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
