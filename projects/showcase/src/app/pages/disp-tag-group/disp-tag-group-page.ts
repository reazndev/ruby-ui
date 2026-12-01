import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuButton, RuTag, RuTagGroup, ruSparkles } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

const LABELS = ['Design', 'Frontend', 'Bug', 'Accessibility', 'Motion', 'Docs', 'Performance'];

@Component({
  selector: 'sc-disp-tag-group-page',
  imports: [SC_KIT, RuTagGroup, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tag group" lede="Tags with one tab stop: arrows move, Space picks, Delete removes. Picked tags rise, and picked neighbours fuse into one pill across the gap.">
      <sc-section title="Filter (multiple)">
        <ru-tag-group [tags]="filters" selection="multiple" [(selected)]="active" aria-label="Filter issues" />
        <p class="note">Picked: {{ active().join(', ') || 'none' }}</p>
      </sc-section>

      <sc-section title="Single">
        <ru-tag-group [tags]="sizes" selection="single" [(selected)]="size" aria-label="Size" />
      </sc-section>

      <sc-section title="Removable">
        <ru-tag-group [(tags)]="labels" removable aria-label="Labels" (removed)="last.set($event)" />
        <div class="row">
          <button ruButton size="sm" (click)="reset()">Reset</button>
          <span class="note">{{ last() ? 'Removed ' + last() : '' }}</span>
        </div>
      </sc-section>

      <sc-section title="Tones, icons, disabled">
        <ru-tag-group [tags]="rich" selection="multiple" [(selected)]="richPicked" aria-label="Status" />
        <ru-tag-group [tags]="sizes" selection="single" [selected]="['M']" disabled aria-label="Disabled" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .note { margin: 0; color: var(--fg-3); font-size: 12.5px; }
    .row { display: flex; align-items: center; gap: 10px; width: 100%; }
    sc-section ru-tag-group { width: 100%; }
  `,
})
export class DispTagGroupPage {
  protected readonly filters = ['Open', 'In review', 'Blocked', 'Done', 'Mine', 'Starred', 'This week'];
  protected readonly active = signal<readonly string[]>(['In review', 'Blocked', 'Mine']);
  protected readonly sizes = ['XS', 'S', 'M', 'L', 'XL'];
  protected readonly size = signal<readonly string[]>(['M']);
  protected readonly labels = signal<readonly string[]>(LABELS);
  protected readonly last = signal('');
  protected readonly rich: RuTag[] = [
    { value: 'live', label: 'Live', tone: 'success' },
    { value: 'building', label: 'Building', tone: 'warning' },
    { value: 'failed', label: 'Failed', tone: 'danger' },
    { value: 'ai', label: 'AI drafted', icon: ruSparkles },
    { value: 'archived', label: 'Archived', disabled: true },
  ];
  protected readonly richPicked = signal<readonly string[]>(['live']);

  protected reset(): void {
    this.labels.set(LABELS);
    this.last.set('');
  }
}
