import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAvatar, RubyChip, RubyChipVariant, RubyTone } from '@reazndev/ruby-ui/display';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import { OWNER, REVIEWER } from '../demo-people';
import { DISP_IMPORTS, DISP_STYLES } from '../disp-shared/disp';

const TAGS: { label: string; tone: RubyTone }[] = [
  { label: 'Design', tone: 'accent' },
  { label: 'Motion', tone: 'info' },
  { label: 'Bug', tone: 'danger' },
  { label: 'Ready', tone: 'success' },
  { label: 'Review', tone: 'warning' },
];

@Component({
  selector: 'sc-disp-chip-page',
  imports: [DISP_IMPORTS, RubyChip, RubyAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Chip" lede="A pill label. Removable chips play out before they go.">
      <div class="controls">
        <button rubyButton [icon]="rubyReset" (click)="reset()">Reset</button>
        <ruby-switch [checked]="removable()" (checkedChange)="removable.set($event)">Removable</ruby-switch>
      </div>
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="chips">
              @for (t of tags()[v.name]; track t.label) {
                <ruby-chip [variant]="v.variant" [tone]="t.tone" [removable]="removable()" [removeLabel]="'Remove ' + t.label" (removed)="drop(v.name, t.label)">
                  {{ t.label }}
                </ruby-chip>
              } @empty {
                <span class="s">All removed</span>
              }
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="With avatar">
        <ruby-chip><ruby-avatar rubyLead [name]="owner.name" [size]="20" />{{ owner.first }}</ruby-chip>
        <ruby-chip variant="tint"><ruby-avatar rubyLead [name]="reviewer.name" [size]="20" />{{ reviewer.first }}</ruby-chip>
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
  protected readonly versions: { name: string; label: string; variant: RubyChipVariant }[] = [
    { name: 'sunken', label: 'Sunken pill · default', variant: 'sunken' },
    { name: 'tint', label: 'Tone tint', variant: 'tint' },
  ];
  protected readonly tags = signal<Record<string, typeof TAGS>>(this.fresh());
  protected readonly rubyReset = rubyRotateCcw;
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
