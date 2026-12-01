import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuAutoSkeleton, RuRoster, RuRosterPerson } from '@reazndev/ruby-ui';
import { SIG_IMPORTS, SIG_STYLES } from '../sig-shared/sig';

const TEAM: RuRosterPerson[] = [
  { name: 'Mara Quist' },
  { name: 'Theo Lind' },
  { name: 'Ines Okafor' },
  { name: 'Jun Park' },
  { name: 'Rhea Solano' },
  { name: 'Ezra Bell' },
  { name: 'Noor Haddad' },
  { name: 'Felix Brandt' },
  { name: 'Ayo Mensah' },
  { name: 'Lena Voss' },
];

@Component({
  selector: 'sc-sig-roster-page',
  imports: [SIG_IMPORTS, RuRoster, RuAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Hover roster" lede="Avatars that answer the pointer.">
      <div class="sig-controls">
        <ru-segmented [value]="count()" (valueChange)="count.set($event ?? 5)" aria-label="People">
          <button [ruToggle]="1">1</button>
          <button [ruToggle]="5">5</button>
          <button [ruToggle]="10">10</button>
        </ru-segmented>
        <ru-switch [(checked)]="longName">Long name</ru-switch>
        <ru-switch [(checked)]="loading">Loading</ru-switch>
      </div>
      <sc-versions>
        <sc-version name="Display name" label="variant=display, default">
          <ru-roster id="roster-c" [people]="people()" [max]="5" [ruSkeleton]="loading()" label="Team" />
        </sc-version>
        <sc-version name="Tray" label="variant=tray">
          <ru-roster id="roster-a" [people]="people()" [max]="5" [ruSkeleton]="loading()" variant="tray" label="Design" />
        </sc-version>
        <sc-version name="Fan stack" label="variant=stack">
          <ru-roster id="roster-b" [people]="people()" [max]="5" [ruSkeleton]="loading()" variant="stack" label="Design" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [SIG_STYLES],
})
export class SigRosterPage {
  protected readonly count = signal(5);
  protected readonly longName = signal(false);
  protected readonly loading = signal(false);
  protected readonly people = computed(() => {
    const team = TEAM.slice(0, this.count());
    return this.longName() ? [{ name: 'Maximiliane van der Oyelaran-Whitford' }, ...team.slice(1)] : team;
  });
}
