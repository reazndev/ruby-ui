import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  rubyCompass,
  rubyFileText,
  rubyGlobe,
  rubySearch,
  rubySettings,
} from '@reazndev/ruby-ui/icons';
import { RubyAutocomplete, type RubyPickOption } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';

const CITIES = [
  'Amsterdam',
  'Barcelona',
  'Berlin',
  'Copenhagen',
  'Lisbon',
  'London',
  'Madrid',
  'Paris',
  'Stockholm',
  'Tokyo',
  'Vienna',
  'Zurich',
];

const COMMANDS: Array<RubyPickOption<string>> = [
  {
    value: 'deploy:production',
    label: 'deploy:production',
    icon: rubyGlobe,
    hint: 'Release',
    keywords: ['ship', 'prod'],
  },
  {
    value: 'docs:generate',
    label: 'docs:generate',
    icon: rubyFileText,
    hint: 'API',
    keywords: ['extract', 'guides'],
  },
  {
    value: 'theme:tokens',
    label: 'theme:tokens',
    icon: rubySettings,
    hint: 'SCSS',
    keywords: ['colors', 'palette'],
  },
  {
    value: 'tour:preview',
    label: 'tour:preview',
    icon: rubyCompass,
    hint: 'Guide',
    keywords: ['walkthrough'],
  },
  {
    value: 'bench:disabled',
    label: 'bench:legacy',
    icon: rubySettings,
    hint: 'Deprecated',
    disabled: true,
  },
];

@Component({
  selector: 'sc-pick-autocomplete-page',
  imports: [SC_KIT, RubyAutocomplete, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Autocomplete"
      lede="Pick a suggestion or press Enter to submit your own text."
    >
      <sc-section title="City or destination">
        <div class="row">
          <ruby-autocomplete
            [options]="cities"
            [(value)]="city"
            [icon]="searchIcon"
            placeholder="City or custom destination"
            aria-label="Destination city"
            (submitted)="submitted.set($event)"
            (picked)="picked.set($event.label)"
          />
          <div class="meta">
            <span
              >Value <strong>{{ city() || '—' }}</strong></span
            >
            <span
              >Last picked <strong>{{ picked() || '—' }}</strong></span
            >
            <span
              >Last submitted <strong>{{ submitted() || '—' }}</strong></span
            >
          </div>
        </div>
      </sc-section>

      <sc-section title="Commands">
        <ng-container *rubyLazy>
          <div class="row">
            <ruby-autocomplete
              [options]="commands"
              [(value)]="command"
              emptyText="No matching commands. You can enter your own."
              placeholder="Enter a command"
              aria-label="Script command"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <div class="row">
            <ruby-autocomplete
              loading
              [options]="commands"
              placeholder="Enter a command"
              aria-label="Script command"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <div class="row">
            <ruby-autocomplete
              disabled
              [options]="commands"
              placeholder="Enter a command"
              aria-label="Script command"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          loading: loading(),
          readonly: readonly(),
          disabled: disabled(),
          filter: filter(),
          openOnFocus: openOnFocus(),
          clearable: clearable(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="filter">Filter</ruby-switch>
          <ruby-switch [(checked)]="openOnFocus">Open on focus</ruby-switch>
          <ruby-switch [(checked)]="clearable">Clearable</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-autocomplete
            [options]="commands"
            [(value)]="playground"
            [loading]="loading()"
            [readonly]="readonly()"
            [disabled]="disabled()"
            [filter]="filter()"
            [openOnFocus]="openOnFocus()"
            [clearable]="clearable()"
            placeholder="Enter a command"
            aria-label="Script command"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-page > sc-section {
      --preview-height: 0px;
    }
    .row {
      min-width: 0;
      width: min(100%, 360px);
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 16px;
    }
    .meta {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      text-align: center;
      color: var(--fg-3);
      font-size: 13px;
      overflow-wrap: anywhere;
      strong {
        display: block;
        margin-top: 4px;
        color: var(--fg);
        font-weight: 600;
      }
    }
  `,
})
export class PickAutocompletePage {
  protected readonly cities = CITIES;
  protected readonly commands = COMMANDS;
  protected readonly searchIcon = rubySearch;

  protected readonly city = signal('Lisbon');
  protected readonly command = signal('');
  protected readonly playground = signal('');
  protected readonly picked = signal('');
  protected readonly submitted = signal('');
  protected readonly loading = signal(false);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  protected readonly filter = signal(true);
  protected readonly openOnFocus = signal(true);
  protected readonly clearable = signal(true);
}
