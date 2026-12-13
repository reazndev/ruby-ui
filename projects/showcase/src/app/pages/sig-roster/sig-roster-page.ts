import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { RubyRoster } from '@reazndev/ruby-ui/signature';
import { TEAM } from '../demo-people';
import { SIG_IMPORTS, SIG_STYLES } from '../sig-shared/sig';

@Component({
  selector: 'sc-sig-roster-page',
  imports: [SIG_IMPORTS, RubyRoster, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Hover roster" lede="Avatars that answer the pointer.">
      <div class="sig-controls">
        <ruby-segmented [value]="count()" (valueChange)="count.set($event ?? 5)" aria-label="People">
          <button [rubyToggle]="1">1</button>
          <button [rubyToggle]="5">5</button>
          <button [rubyToggle]="10">10</button>
        </ruby-segmented>
        <ruby-switch [(checked)]="longName">Long name</ruby-switch>
        <ruby-switch [(checked)]="loading">Loading</ruby-switch>
      </div>
      <sc-versions>
        <sc-version name="Display name" label="variant=display, default">
          <ruby-roster id="roster-c" [people]="people()" [max]="5" [rubySkeleton]="loading()" label="Team" />
        </sc-version>
        <sc-version name="Tray" label="variant=tray">
          <ruby-roster id="roster-a" [people]="people()" [max]="5" [rubySkeleton]="loading()" variant="tray" label="Design" />
        </sc-version>
        <sc-version name="Fan stack" label="variant=stack">
          <ruby-roster id="roster-b" [people]="people()" [max]="5" [rubySkeleton]="loading()" variant="stack" label="Design" />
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
    return this.longName() ? [{ name: 'Montserrat Garrido de la Fuente' }, ...team.slice(1)] : team;
  });
}
