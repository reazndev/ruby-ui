import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyNumberField } from '@reazndev/ruby-ui/fields';
import { RubyMultiSelect, type RubyMultiSelectLook, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { PICK_SIDE_OPTIONS, placementOf } from '@showcase/kit/placement';
import { LABELS, PEOPLE } from '@showcase/pages/pick-shared/data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-pick-multi-select-page',
  imports: [SC_KIT, RubyMultiSelect, RubyNumberField, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Multi-select"
      lede="Pick several; chips come and go with motion."
    >
      <sc-versions>
        <sc-version
          name="chips"
          label="Chips inside, default"
        >
          <ruby-multi-select
            [options]="labels"
            [(value)]="chips"
            placeholder="Labels"
            aria-label="Labels"
          />
        </sc-version>
        <sc-version
          name="count"
          label="Rolling count"
        >
          <ruby-multi-select
            look="count"
            [options]="labels"
            [(value)]="count"
            placeholder="Labels"
            aria-label="Labels"
          />
        </sc-version>
      </sc-versions>

      <sc-section title="Many picked">
        <ng-container *rubyLazy>
          <ruby-multi-select
            [options]="labels"
            [(value)]="many"
            placeholder="Labels"
            aria-label="Labels"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-multi-select
            loading
            [options]="labels"
            placeholder="Labels"
            aria-label="Labels"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-multi-select
            disabled
            [options]="labels"
            [value]="chips()"
            placeholder="Labels"
            aria-label="Labels"
          />
          <ruby-multi-select
            look="count"
            disabled
            [options]="labels"
            [value]="count()"
            placeholder="Labels"
            aria-label="Labels"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Long list">
        <ng-container *rubyLazy>
          <ruby-multi-select
            [options]="people"
            [(value)]="owners"
            placeholder="Owners"
            aria-label="Owners"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          placement: placement(),
          look: look(),
          maxChips: maxChips(),
          maxSelected: maxSelected(),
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
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'chips')"
              aria-label="Look"
          /></label>
          @if (look() === 'chips') {
            <label class="ctrl"
              >Visible chips
              <ruby-number-field
                [(value)]="maxChips"
                [min]="1"
                aria-label="Visible chips"
            /></label>
          }
          <label class="ctrl"
            >Maximum
            <ruby-number-field
              [(value)]="maxSelected"
              [min]="1"
              aria-label="Maximum"
          /></label>
          <ruby-switch [(checked)]="filter">Filter</ruby-switch>
          <ruby-switch
            [checked]="searchIcon() ?? look() === 'count'"
            (checkedChange)="searchIcon.set($event)"
            >Search icon</ruby-switch
          >
          <ruby-switch [(checked)]="openOnFocus">Open on focus</ruby-switch>
          <ruby-switch [(checked)]="clearable">Clearable</ruby-switch>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-multi-select
            [placement]="placement()"
            [look]="look()"
            [maxChips]="maxChips()"
            [maxSelected]="maxSelected()"
            [options]="labels"
            [(value)]="tweaked"
            [filter]="filter()"
            [searchIcon]="searchIcon()"
            [openOnFocus]="openOnFocus()"
            [clearable]="clearable()"
            [loading]="loading()"
            [readonly]="readonly()"
            [disabled]="disabled()"
            placeholder="Add"
            aria-label="Labels"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickMultiSelectPage {
  protected readonly sides = PICK_SIDE_OPTIONS;
  protected readonly side = signal<'top' | 'bottom'>('bottom');
  protected readonly placement = computed(() => placementOf(this.side(), 'start'));
  protected readonly labels = LABELS;
  protected readonly people = PEOPLE;
  protected readonly chips = signal(['bug', 'design']);
  protected readonly count = signal(['feature', 'security']);
  protected readonly many = signal(LABELS.slice(0, 6).map((l) => l.value));

  protected readonly tweaked = signal<string[]>([]);
  protected readonly look = signal<RubyMultiSelectLook>('chips');
  protected readonly lookOptions = pickOptions<RubyMultiSelectLook>(['chips', 'count']);
  protected readonly owners = signal<string[]>([]);
  protected readonly maxChips = signal<number | null>(null);
  protected readonly maxSelected = signal<number | null>(null);
  protected readonly filter = signal(true);
  /** Unset follows the look, the way the component does. */
  protected readonly searchIcon = signal<boolean | undefined>(undefined);
  protected readonly openOnFocus = signal(false);
  protected readonly clearable = signal(false);
  protected readonly loading = signal(false);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
}
