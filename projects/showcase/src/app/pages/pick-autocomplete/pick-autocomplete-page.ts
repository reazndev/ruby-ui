import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAutocomplete, RuAutocompleteSuggestion, ruMail, ruUser } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

const CITIES = ['Amsterdam', 'Barcelona', 'Berlin', 'Bern', 'Copenhagen', 'Geneva', 'Lausanne', 'Lisbon', 'London', 'Lucerne', 'Lyon', 'Madrid', 'Milan', 'Munich', 'Oslo', 'Paris', 'Prague', 'Rome', 'Stockholm', 'Vienna', 'Zurich'];

@Component({
  selector: 'sc-pick-autocomplete-page',
  imports: [SC_KIT, RuAutocomplete],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Autocomplete" lede="A text field that suggests completions. Any text is a valid value; a suggestion only fills it in. Enter keeps what you typed unless the arrows moved onto a suggestion.">
      <sc-section title="Cities">
        <ru-autocomplete [suggestions]="cities" [(value)]="city" placeholder="City" aria-label="City" clearable (committed)="log.set('Committed: ' + $event)" />
        <p class="note">Value: “{{ city() }}”. {{ log() }}</p>
      </sc-section>

      <sc-section title="Rich suggestions, no icon, open on focus">
        <ru-autocomplete [suggestions]="people" [(value)]="to" [icon]="mail" [minLength]="0" placeholder="Send to" aria-label="Send to" />
      </sc-section>

      <sc-section title="Loading and disabled">
        <ru-autocomplete [suggestions]="cities" value="Ber" loading placeholder="Loading" aria-label="Loading example" />
        <ru-autocomplete [suggestions]="cities" value="Zurich" disabled aria-label="Disabled example" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .note { margin: 6px 0 0; color: var(--fg-3); font-size: 12.5px; width: 100%; }
  `,
})
export class PickAutocompletePage {
  protected readonly cities = CITIES;
  protected readonly mail = ruMail;
  protected readonly city = signal('');
  protected readonly to = signal('');
  protected readonly log = signal('');
  protected readonly people: RuAutocompleteSuggestion[] = [
    { value: 'ada@ruby.dev', label: 'ada@ruby.dev', icon: ruUser, hint: 'Ada Lovelace', keywords: ['Ada', 'Lovelace'] },
    { value: 'grace@ruby.dev', label: 'grace@ruby.dev', icon: ruUser, hint: 'Grace Hopper', keywords: ['Grace', 'Hopper'] },
    { value: 'linus@ruby.dev', label: 'linus@ruby.dev', icon: ruUser, hint: 'Linus Torvalds', keywords: ['Linus'] },
    { value: 'margaret@ruby.dev', label: 'margaret@ruby.dev', icon: ruUser, hint: 'Margaret Hamilton', keywords: ['Margaret', 'Hamilton'] },
  ];
}
