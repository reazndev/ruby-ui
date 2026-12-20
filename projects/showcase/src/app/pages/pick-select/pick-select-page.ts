import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySelect, type RubySelectLook } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { PICK_SIDE_OPTIONS, placementOf } from '@showcase/kit/placement';
import { PEOPLE, STATUSES } from '@showcase/pages/pick-shared/data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-pick-select-page',
  imports: [SC_KIT, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Select"
      lede="A pill that opens a list from where you clicked."
    >
      <sc-section title="Default">
        <div class="col">
          <ruby-select
            [options]="statuses"
            [(value)]="status"
            aria-label="Status"
          />
          <p class="note">{{ status() }}</p>
        </div>
      </sc-section>

      <sc-section title="With search">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-select
              search
              [options]="people"
              [(value)]="owner"
              placeholder="Owner"
              aria-label="Owner"
            />
            <p class="note">{{ owner() ?? '—' }}</p>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Long list">
        <ng-container *rubyLazy>
          <ruby-select
            [options]="people"
            [(value)]="owner"
            placeholder="Owner"
            aria-label="Owner"
          />
        </ng-container>
      </sc-section>

      <sc-section title="With a label inside">
        <ruby-select
          label="Status"
          [options]="statuses"
          [(value)]="status"
          aria-label="Status"
        />
      </sc-section>

      <sc-section title="Quiet, for toolbars and dense rows">
        <ng-container *rubyLazy>
          <ruby-select
            look="quiet"
            [options]="statuses"
            [(value)]="status"
            aria-label="Status"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-select
            loading
            [options]="statuses"
            placeholder="Status"
            aria-label="Status"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-select
            disabled
            [options]="statuses"
            [value]="status()"
            aria-label="Status"
          />
          <ruby-select
            search
            disabled
            [options]="people"
            [value]="owner()"
            placeholder="Owner"
            aria-label="Owner"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          placement: placement(),
          look: look(),
          search: search(),
          searchIcon: searchIcon(),
          filter: filter(),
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
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'field')"
              aria-label="Look"
          /></label>
          <ruby-switch [(checked)]="search">Search</ruby-switch>
          @if (search()) {
            <ruby-switch [(checked)]="searchIcon">Search icon</ruby-switch>
            <ruby-switch [(checked)]="filter">Filter</ruby-switch>
          }
          <ruby-switch [(checked)]="clearable">Clearable</ruby-switch>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-select
            [placement]="placement()"
            [look]="look()"
            [search]="search()"
            [searchIcon]="searchIcon()"
            [filter]="filter()"
            [clearable]="clearable()"
            [loading]="loading()"
            [readonly]="readonly()"
            [disabled]="disabled()"
            [options]="statuses"
            [(value)]="tweaked"
            placeholder="Pick one"
            aria-label="Status"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickSelectPage {
  protected readonly sides = PICK_SIDE_OPTIONS;
  protected readonly side = signal<'top' | 'bottom'>('bottom');
  protected readonly placement = computed(() => placementOf(this.side(), 'start'));
  protected readonly statuses = STATUSES;
  protected readonly people = PEOPLE;
  protected readonly status = signal<string | undefined>('progress');
  protected readonly owner = signal<string | undefined>(undefined);

  protected readonly tweaked = signal<string | undefined>(undefined);
  protected readonly look = signal<RubySelectLook>('field');
  protected readonly search = signal(false);
  protected readonly searchIcon = signal(true);
  protected readonly filter = signal(true);
  protected readonly lookOptions = pickOptions<RubySelectLook>(['field', 'quiet']);
  protected readonly clearable = signal(false);
  protected readonly loading = signal(false);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
}
