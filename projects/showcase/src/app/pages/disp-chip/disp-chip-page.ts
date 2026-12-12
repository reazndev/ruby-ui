import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAvatar, RuChip, RuChipVariant, RuTone, ruRotateCcw } from '@reazndev/ruby-ui';
import { OWNER, REVIEWER } from '../demo-people';
import { DISP_IMPORTS, DISP_STYLES } from '../disp-shared/disp';

const TAGS: { label: string; tone: RuTone }[] = [
  { label: 'Design', tone: 'accent' },
  { label: 'Motion', tone: 'info' },
  { label: 'Bug', tone: 'danger' },
  { label: 'Ready', tone: 'success' },
  { label: 'Review', tone: 'warning' },
];

@Component({
  selector: 'sc-disp-chip-page',
  imports: [DISP_IMPORTS, RuChip, RuAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Chip" lede="A pill label. Removable chips play out before they go.">
      <div class="controls">
        <button ruButton [icon]="ruReset" (click)="reset()">Reset</button>
        <ru-switch [checked]="removable()" (checkedChange)="removable.set($event)">Removable</ru-switch>
      </div>
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="chips">
              @for (t of tags()[v.name]; track t.label) {
                <ru-chip [variant]="v.variant" [tone]="t.tone" [removable]="removable()" [removeLabel]="'Remove ' + t.label" (removed)="drop(v.name, t.label)">
                  {{ t.label }}
                </ru-chip>
              } @empty {
                <span class="s">All removed</span>
              }
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="With avatar">
        <ru-chip><ru-avatar ruLead [name]="owner.name" [size]="20" />{{ owner.first }}</ru-chip>
        <ru-chip variant="tint"><ru-avatar ruLead [name]="reviewer.name" [size]="20" />{{ reviewer.first }}</ru-chip>
      </sc-section>
    </sc-page>
  `,
  styles: [
    DISP_STYLES,
    `
      .chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; max-width: 280px; }
    `,
  ],
})
export class DispChipPage {
  protected readonly reviewer = REVIEWER;
  protected readonly owner = OWNER;
  protected readonly versions: { name: string; label: string; variant: RuChipVariant }[] = [
    { name: 'sunken', label: 'Sunken pill · default', variant: 'sunken' },
    { name: 'tint', label: 'Tone tint', variant: 'tint' },
  ];
  protected readonly tags = signal<Record<string, typeof TAGS>>(this.fresh());
  protected readonly ruReset = ruRotateCcw;
  protected readonly removable = signal(true);

  protected drop(version: string, label: string): void {
    this.tags.update((all) => ({ ...all, [version]: all[version].filter((t) => t.label !== label) }));
  }

  protected reset(): void {
    this.tags.set(this.fresh());
  }

  private fresh(): Record<string, typeof TAGS> {
    return { sunken: [...TAGS], tint: [...TAGS] };
  }
}
