import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyTagInput } from '@reazndev/ruby-ui/extras';
import { RubyNumberField } from '@reazndev/ruby-ui/fields';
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
  imports: [RubySelect, SC_KIT, RubyTagInput, RubyNumberField, RubySwitch],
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
        [values]="{
          placement: placement(),
          max: max(),
          filter: filter(),
          allowCreate: allowCreate(),
          addOnBlur: addOnBlur(),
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
            >Maximum
            <ruby-number-field
              [value]="max() ?? null"
              (valueChange)="max.set($event ?? undefined)"
              [min]="1"
              aria-label="Maximum"
          /></label>
          <ruby-switch [(checked)]="filter">Filter</ruby-switch>
          <ruby-switch [(checked)]="allowCreate">Allow new tags</ruby-switch>
          <ruby-switch [(checked)]="addOnBlur">Add on blur</ruby-switch>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-tag-input
            [placement]="placement()"
            [(value)]="tags"
            [suggestions]="known"
            [max]="max()"
            [filter]="filter()"
            [allowCreate]="allowCreate()"
            [addOnBlur]="addOnBlur()"
            [loading]="loading()"
            [readonly]="readonly()"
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
  protected readonly max = signal<number | undefined>(undefined);
  protected readonly filter = signal(true);
  protected readonly allowCreate = signal(true);
  protected readonly addOnBlur = signal(false);
  protected readonly loading = signal(false);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  protected readonly many = signal(TEAM.slice(0, 4).map((p) => p.email));
  protected readonly empty = signal<string[]>([]);
}
