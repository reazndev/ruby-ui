import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyListbox, type RubyListboxLook, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { REVIEWER } from '@showcase/pages/demo-people';
import { LABELS, PEOPLE, STATUSES } from '@showcase/pages/pick-shared/data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

type ListboxMode = 'single' | 'multiple';

@Component({
  selector: 'sc-pick-listbox-page',
  imports: [SC_KIT, RubyListbox, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Listbox"
      lede="One highlight slides between rows and follows the pointer."
    >
      <sc-versions>
        <sc-version
          name="thumb"
          label="Sunken pill, default"
        >
          <div class="col">
            <ruby-listbox
              class="wide"
              [options]="statuses"
              [(value)]="status"
              aria-label="Status"
            />
            <p class="note">{{ status() }}</p>
          </div>
        </sc-version>
        <sc-version
          name="pill"
          label="Soft pill"
        >
          <div class="col">
            <ruby-listbox
              class="wide"
              look="pill"
              [options]="statuses"
              [(value)]="status2"
              aria-label="Status"
            />
            <p class="note">{{ status2() }}</p>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Several choices">
        <ng-container *rubyLazy>
          <ruby-listbox
            class="wide"
            mode="multiple"
            [options]="labels"
            [(value)]="picked"
            aria-label="Labels"
          />
          <ruby-listbox
            class="wide"
            look="pill"
            mode="multiple"
            [options]="labels"
            [(value)]="picked"
            aria-label="Labels"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Long list">
        <ng-container *rubyLazy>
          <ruby-listbox
            class="wide"
            [options]="people"
            [(value)]="person"
            aria-label="Owner"
          />
          <ruby-listbox
            class="wide"
            look="pill"
            [options]="people"
            [(value)]="person"
            aria-label="Owner"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-listbox
            class="wide"
            disabled
            [options]="statuses"
            [value]="status()"
            aria-label="Status"
          />
          <ruby-listbox
            class="wide"
            look="pill"
            disabled
            [options]="statuses"
            [value]="status2()"
            aria-label="Status"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ look: look(), mode: mode(), bare: bare(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'thumb')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >Mode
            <ruby-select
              [options]="modeOptions"
              [value]="mode()"
              (valueChange)="mode.set($event ?? 'single')"
              aria-label="Mode"
          /></label>
          <ruby-switch [(checked)]="bare">Bare</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-listbox
            class="wide"
            [look]="look()"
            [mode]="mode()"
            [bare]="bare()"
            [disabled]="disabled()"
            [options]="labels"
            [(value)]="tweaked"
            aria-label="Labels"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickListboxPage {
  protected readonly statuses = STATUSES;
  protected readonly labels = LABELS.slice(0, 6);
  protected readonly people = PEOPLE;
  protected readonly status = signal(['progress']);
  protected readonly status2 = signal(['todo']);
  protected readonly picked = signal(['bug', 'design']);
  protected readonly person = signal([REVIEWER.id]);

  protected readonly tweaked = signal<string[]>([]);
  protected readonly look = signal<RubyListboxLook>('thumb');
  protected readonly mode = signal<ListboxMode>('single');
  protected readonly lookOptions = pickOptions<RubyListboxLook>(['thumb', 'pill']);
  protected readonly modeOptions = pickOptions<ListboxMode>(['single', 'multiple']);
  protected readonly bare = signal(false);
  protected readonly disabled = signal(false);
}
