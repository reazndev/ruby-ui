import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyTagInput } from '@reazndev/ruby-ui/extras';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { PICK_SIDE_OPTIONS, placementOf } from '@showcase/kit/placement';
import { TEAM } from '@showcase/pages/demo-people';

const KNOWN = [
  'angular',
  'design',
  'motion',
  'tokens',
  'a11y',
  'icons',
  'shape',
  'docs',
  'release',
  'bug',
  'perf',
];

@Component({
  selector: 'sc-ext-tag-input-page',
  imports: [RubySelect, SC_KIT, RubyTagInput, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Tag input"
      lede="Type, then Enter or comma. Paste a list to split it."
    >
      <sc-section title="With suggestions">
        <ruby-tag-input
          [(value)]="tags"
          [suggestions]="known"
          aria-label="Tags"
        />
      </sc-section>
      <sc-section title="Many tags">
        <ng-container *rubyLazy>
          <ruby-tag-input
            [(value)]="many"
            placeholder="Add email"
            aria-label="Recipients"
          />
        </ng-container>
      </sc-section>
      <sc-section title="Empty">
        <ng-container *rubyLazy>
          <ruby-tag-input
            [(value)]="empty"
            aria-label="Tags"
          />
        </ng-container>
      </sc-section>
      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-tag-input
            [value]="tags()"
            disabled
            aria-label="Tags"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ placement: placement(), disabled: disabled() }"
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
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-tag-input
            [placement]="placement()"
            [(value)]="tags"
            [disabled]="disabled()"
            aria-label="Tags"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
})
export class ExtTagInputPage {
  protected readonly sides = PICK_SIDE_OPTIONS;
  protected readonly side = signal<'top' | 'bottom'>('bottom');
  protected readonly placement = computed(() => placementOf(this.side(), 'start'));
  protected readonly known = KNOWN;
  protected readonly tags = signal(['design', 'motion']);
  protected readonly disabled = signal(false);
  protected readonly many = signal(TEAM.slice(0, 4).map((p) => p.email));
  protected readonly empty = signal<string[]>([]);
}
