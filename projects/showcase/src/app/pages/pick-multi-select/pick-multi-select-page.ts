import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyMultiSelect, RubyMultiSelectLook } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '../../kit/kit';
import { LABELS, PEOPLE } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-multi-select-page',
  imports: [SC_KIT, RubyMultiSelect, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Multi-select" lede="Pick several; chips come and go with motion.">
      <sc-versions>
        <sc-version name="chips" label="Chips inside, default">
          <ruby-multi-select [options]="labels" [(value)]="chips" placeholder="Labels" aria-label="Labels" />
        </sc-version>
        <sc-version name="count" label="Rolling count">
          <ruby-multi-select look="count" [options]="labels" [(value)]="count" placeholder="Labels" aria-label="Labels" />
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="look()" (valueChange)="look.set($event ?? 'chips')" aria-label="Look">
            <button rubyToggle="chips">Chips</button>
            <button rubyToggle="count">Count</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="long">Long list</ruby-switch>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            <ruby-multi-select
              [look]="look()"
              [options]="long() ? people : labels"
              [(value)]="tweaked"
              [disabled]="disabled()"
              [loading]="loading()"
              placeholder="Add"
              aria-label="Demo"
            />
          </div>
        </div>
      </sc-section>

      <sc-section title="Many picked">
        <ruby-multi-select [options]="labels" [(value)]="many" placeholder="Labels" aria-label="Labels" />
      </sc-section>

      <sc-section title="Loading">
        <ruby-multi-select loading [options]="labels" placeholder="Labels" aria-label="Labels" />
      </sc-section>

      <sc-section title="Disabled">
        <ruby-multi-select disabled [options]="labels" [value]="chips()" placeholder="Labels" aria-label="Labels" />
        <ruby-multi-select look="count" disabled [options]="labels" [value]="count()" placeholder="Labels" aria-label="Labels" />
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickMultiSelectPage {
  protected readonly labels = LABELS;
  protected readonly people = PEOPLE;
  protected readonly chips = signal(['bug', 'design']);
  protected readonly count = signal(['feature', 'security']);
  protected readonly many = signal(LABELS.slice(0, 6).map((l) => l.value));

  protected readonly tweaked = signal<string[]>([]);
  protected readonly look = signal<RubyMultiSelectLook>('chips');
  protected readonly long = signal(false);
  protected readonly loading = signal(false);
  protected readonly disabled = signal(false);
}
