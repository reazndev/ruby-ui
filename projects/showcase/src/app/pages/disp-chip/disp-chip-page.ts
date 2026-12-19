import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RubyAvatar,
  RubyChip,
  type RubyChipVariant,
  type RubyTone,
} from '@reazndev/ruby-ui/display';
import { RubyLayout } from '@reazndev/ruby-ui/effects';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { OWNER, REVIEWER } from '@showcase/pages/demo-people';
import { DISP_IMPORTS, DISP_STYLES } from '@showcase/pages/disp-shared/disp';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const TAGS: Array<{ label: string; tone: RubyTone }> = [
  { label: 'Design', tone: 'accent' },
  { label: 'Motion', tone: 'info' },
  { label: 'Bug', tone: 'danger' },
  { label: 'Ready', tone: 'success' },
  { label: 'Review', tone: 'warning' },
];

@Component({
  selector: 'sc-disp-chip-page',
  imports: [DISP_IMPORTS, RubyChip, RubyAvatar, RubySelect, RubyLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Chip"
      lede="A pill label. Removable chips play out before they go."
    >
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version
            [name]="v.name"
            [label]="v.label"
          >
            <div class="chips">
              @for (t of tags()[v.name]; track t.label) {
                <ruby-chip
                  rubyLayout
                  [variant]="v.variant"
                  [tone]="t.tone"
                  removable
                  [removeLabel]="'Remove ' + t.label"
                  (removed)="drop(v.name, t.label)"
                >
                  {{ t.label }}
                </ruby-chip>
              } @empty {
                <span class="s">All removed</span>
              }
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Not removable">
        <ng-container *rubyLazy>
          @for (t of allTags; track t.label) {
            <ruby-chip [tone]="t.tone">{{ t.label }}</ruby-chip>
          }
        </ng-container>
      </sc-section>

      <sc-section title="With avatar">
        <ng-container *rubyLazy>
          <ruby-chip
            ><ruby-avatar
              rubyLead
              [name]="owner.name"
              [size]="20"
            />{{ owner.first }}</ruby-chip
          >
          <ruby-chip variant="tint"
            ><ruby-avatar
              rubyLead
              [name]="reviewer.name"
              [size]="20"
            />{{ reviewer.first }}</ruby-chip
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ variant: variant(), tone: tone(), removable: removable() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'sunken')"
              aria-label="Variant"
          /></label>
          <label class="ctrl"
            >Tone
            <ruby-select
              [options]="toneOptions"
              [value]="tone()"
              (valueChange)="tone.set($event ?? 'neutral')"
              aria-label="Tone"
          /></label>
          <ruby-switch [(checked)]="removable">Removable</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-chip
            [variant]="variant()"
            [tone]="tone()"
            [removable]="removable()"
            >Design</ruby-chip
          >
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    DISP_STYLES,
    `
      .chips {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        max-width: 280px;
      }
    `,
  ],
})
export class DispChipPage {
  protected readonly reviewer = REVIEWER;
  protected readonly owner = OWNER;
  protected readonly versions: Array<{ name: string; label: string; variant: RubyChipVariant }> = [
    { name: 'sunken', label: 'Sunken pill · default', variant: 'sunken' },
    { name: 'tint', label: 'Tone tint', variant: 'tint' },
  ];
  protected readonly tags = signal<Record<string, typeof TAGS>>(this.fresh());
  protected readonly allTags = TAGS;
  protected readonly variant = signal<RubyChipVariant>('sunken');
  protected readonly tone = signal<RubyTone>('neutral');
  protected readonly removable = signal(false);
  protected readonly variantOptions = pickOptions<RubyChipVariant>(['sunken', 'tint']);
  protected readonly toneOptions = pickOptions<RubyTone>([
    'neutral',
    'accent',
    'success',
    'warning',
    'info',
    'danger',
  ]);

  protected drop(version: string, label: string): void {
    this.tags.update((all) => ({
      ...all,
      [version]: all[version].filter((t) => t.label !== label),
    }));
  }

  private fresh(): Record<string, typeof TAGS> {
    return { sunken: [...TAGS], tint: [...TAGS] };
  }
}
