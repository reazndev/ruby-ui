import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuAutocomplete,
  RuPickOption,
  RuSwitch,
  ruCompass,
  ruFileText,
  ruGlobe,
  ruSearch,
  ruSettings,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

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

const COMMANDS: RuPickOption<string>[] = [
  { value: 'deploy:production', label: 'deploy:production', icon: ruGlobe, hint: 'Release', keywords: ['ship', 'prod'] },
  { value: 'docs:generate', label: 'docs:generate', icon: ruFileText, hint: 'API', keywords: ['extract', 'guides'] },
  { value: 'theme:tokens', label: 'theme:tokens', icon: ruSettings, hint: 'SCSS', keywords: ['colors', 'palette'] },
  { value: 'tour:preview', label: 'tour:preview', icon: ruCompass, hint: 'Guide', keywords: ['walkthrough'] },
  { value: 'bench:disabled', label: 'bench:legacy', icon: ruSettings, hint: 'Deprecated', disabled: true },
];

@Component({
  selector: 'sc-pick-autocomplete-page',
  imports: [SC_KIT, RuAutocomplete, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Autocomplete"
      lede="Free-text input with ranked suggestions via commandScore. Any typed value is accepted and preserved on blur."
    >
      <sc-section title="Free-text cities">
        <div class="row">
          <ru-autocomplete
            [options]="cities"
            [(value)]="city"
            [icon]="searchIcon"
            placeholder="City or custom destination"
            aria-label="Destination city"
            (submitted)="submitted.set($event)"
            (picked)="picked.set($event.label)"
          />
          <div class="meta">
            <span>Value: <strong>{{ city() || '—' }}</strong></span>
            <span>Last picked: <strong>{{ picked() || '—' }}</strong></span>
            <span>Last submitted: <strong>{{ submitted() || '—' }}</strong></span>
          </div>
        </div>
      </sc-section>

      <sc-section title="Rich options, loading and disabled">
        <div class="controls">
          <ru-switch [(checked)]="loading">Loading</ru-switch>
          <ru-switch [(checked)]="disabled">Disabled</ru-switch>
        </div>
        <div class="row">
          <ru-autocomplete
            [options]="commands"
            [(value)]="command"
            [loading]="loading()"
            [disabled]="disabled()"
            mark="check"
            emptyText="Press Enter to run custom script"
            placeholder="Run script or type command"
            aria-label="Script command"
          />
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 12px;
    }
    .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      color: var(--fg-3);
      font-size: 13px;
      strong { color: var(--fg); font-weight: 600; }
    }
  `,
})
export class PickAutocompletePage {
  protected readonly cities = CITIES;
  protected readonly commands = COMMANDS;
  protected readonly searchIcon = ruSearch;

  protected readonly city = signal('Lisbon');
  protected readonly command = signal('');
  protected readonly picked = signal('');
  protected readonly submitted = signal('');
  protected readonly loading = signal(false);
  protected readonly disabled = signal(false);
}
