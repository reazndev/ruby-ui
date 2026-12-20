import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCombobox, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { PICK_SIDE_OPTIONS, placementOf } from '@showcase/kit/placement';
import { REVIEWER } from '@showcase/pages/demo-people';
import { PEOPLE } from '@showcase/pages/pick-shared/data';

@Component({
  selector: 'sc-pick-combobox-page',
  imports: [RubySelect, SC_KIT, RubyCombobox, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Combobox"
      lede="Type to narrow the list. Ranked like cmdk, with the matched letters in bold."
    >
      <sc-section title="Default">
        <div class="col">
          <ruby-combobox
            [options]="people"
            [(value)]="owner"
            placeholder="Assign to"
            aria-label="Owner"
          />
          <p class="note">{{ owner() ?? '—' }}</p>
        </div>
      </sc-section>

      <sc-section title="No value">
        <ng-container *rubyLazy>
          <ruby-combobox
            [options]="people"
            [(value)]="empty"
            placeholder="Assign to"
            aria-label="Owner"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-combobox
            loading
            [options]="people"
            placeholder="Assign to"
            aria-label="Owner"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-combobox
            disabled
            [options]="people"
            [value]="owner()"
            placeholder="Assign to"
            aria-label="Owner"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          placement: placement(),
          filter: filter(),
          searchIcon: searchIcon(),
          openOnFocus: openOnFocus(),
          clearable: clearable(),
          loading: loading(),
          readonly: readonly(),
          disabled: disabled(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Side
            <ruby-select
              [options]="sides"
              [value]="side()"
              (valueChange)="side.set($event ?? 'bottom')"
              aria-label="Side"
          /></label>
          <ruby-switch [(checked)]="filter">Filter</ruby-switch>
          <ruby-switch [(checked)]="searchIcon">Search icon</ruby-switch>
          <ruby-switch [(checked)]="openOnFocus">Open on focus</ruby-switch>
          <ruby-switch [(checked)]="clearable">Clearable</ruby-switch>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-combobox
            [placement]="placement()"
            [options]="people"
            [(value)]="chosen"
            [filter]="filter()"
            [searchIcon]="searchIcon()"
            [openOnFocus]="openOnFocus()"
            [clearable]="clearable()"
            [loading]="loading()"
            [readonly]="readonly()"
            [disabled]="disabled()"
            placeholder="Assign to"
            aria-label="Owner"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickComboboxPage {
  protected readonly sides = PICK_SIDE_OPTIONS;
  protected readonly side = signal<'top' | 'bottom'>('bottom');
  protected readonly placement = computed(() => placementOf(this.side(), 'start'));
  protected readonly people = PEOPLE;
  protected readonly owner = signal<string | undefined>(REVIEWER.id);
  protected readonly chosen = signal<string | undefined>(undefined);
  protected readonly empty = signal<string | undefined>(undefined);
  protected readonly filter = signal(true);
  protected readonly searchIcon = signal(true);
  protected readonly openOnFocus = signal(false);
  protected readonly clearable = signal(false);
  protected readonly loading = signal(false);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
}
