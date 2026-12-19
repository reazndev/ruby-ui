import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { RubyRoster, type RubyRosterVariant } from '@reazndev/ruby-ui/signature';
import { TEAM } from '@showcase/pages/demo-people';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';
import { SIG_IMPORTS, SIG_STYLES } from '@showcase/pages/sig-shared/sig';

@Component({
  selector: 'sc-sig-roster-page',
  imports: [SIG_IMPORTS, RubyRoster, RubyAutoSkeleton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Hover roster"
      lede="Avatars that answer the pointer."
    >
      <sc-section title="Display name">
        <ruby-roster
          [people]="people"
          [max]="5"
          label="Team"
        />
      </sc-section>

      <sc-section title="Tray">
        <ng-container *rubyLazy>
          <ruby-roster
            [people]="people"
            [max]="5"
            variant="tray"
            label="Design"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Fan stack">
        <ng-container *rubyLazy>
          <ruby-roster
            [people]="people"
            [max]="5"
            variant="stack"
            label="Design"
          />
        </ng-container>
      </sc-section>

      <sc-section title="One person">
        <ng-container *rubyLazy>
          <ruby-roster
            [people]="one"
            label="Team"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Long name">
        <ng-container *rubyLazy>
          <ruby-roster
            [people]="longName"
            [max]="5"
            label="Team"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-roster
            [people]="people"
            [max]="5"
            [rubySkeleton]="true"
            label="Team"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ variant: variant(), max: max(), loading: loading() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'display')"
              aria-label="Variant"
          /></label>
          <label class="ctrl"
            >Max
            <ruby-select
              [options]="maxOptions"
              [value]="'' + max()"
              (valueChange)="max.set(+($event ?? 5))"
              aria-label="Max"
          /></label>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-roster
            [people]="people"
            [variant]="variant()"
            [max]="max()"
            [rubySkeleton]="loading()"
            label="Team"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    SIG_STYLES,
    `
      .ctrl {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--fg-2);
      }
    `,
  ],
})
export class SigRosterPage {
  protected readonly people = TEAM.slice(0, 10);
  protected readonly one = TEAM.slice(0, 1);
  protected readonly longName = [{ name: 'Montserrat Garrido de la Fuente' }, ...TEAM.slice(1, 5)];
  protected readonly variantOptions = pickOptions<RubyRosterVariant>(['display', 'tray', 'stack']);
  protected readonly maxOptions = pickOptions(['3', '5', '8']);
  protected readonly variant = signal<RubyRosterVariant>('display');
  protected readonly max = signal(5);
  protected readonly loading = signal(false);
}
