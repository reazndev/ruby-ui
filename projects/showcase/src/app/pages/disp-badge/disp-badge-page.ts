import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyBadge, type RubyTone } from '@reazndev/ruby-ui/display';
import { rubyBell } from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-disp-badge-page',
  imports: [LAY_IMPORTS, RubyBadge, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Badge"
      lede="A raised pill for a count or a status. Counts roll."
    >
      <sc-section title="Counts">
        @for (t of tones; track t.tone) {
          <ruby-badge
            [tone]="t.tone"
            [count]="8"
          />
        }
      </sc-section>

      <sc-section title="Large counts">
        <ng-container *rubyLazy>
          <ruby-badge
            tone="accent"
            [count]="99"
          />
          <ruby-badge
            tone="accent"
            [count]="120"
          />
          <ruby-badge
            tone="accent"
            [count]="120"
            [max]="999"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Status">
        <ng-container *rubyLazy>
          @for (t of tones; track t.tone) {
            <ruby-badge [tone]="t.tone">{{ t.label }}</ruby-badge>
          }
        </ng-container>
      </sc-section>

      <sc-section title="On an icon">
        <ng-container *rubyLazy>
          <span class="bell"
            ><ruby-icon [icon]="rubyBell" /><ruby-badge
              class="on-icon"
              tone="accent"
              [count]="8"
          /></span>
          <span class="bell"
            ><ruby-icon [icon]="rubyBell" /><ruby-badge
              class="on-icon"
              tone="accent"
              [count]="128"
          /></span>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ tone: tone(), max: max() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Tone
            <ruby-select
              [options]="toneOptions"
              [value]="tone()"
              (valueChange)="tone.set($event ?? 'neutral')"
              aria-label="Tone"
          /></label>
          <label class="ctrl"
            >Max
            <ruby-select
              [options]="maxOptions"
              [value]="max()"
              (valueChange)="max.set($event ?? 99)"
              aria-label="Max"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-badge
            [count]="120"
            [tone]="tone()"
            [max]="max()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .bell {
        position: relative;
        display: inline-grid;
        place-items: center;
        width: 36px;
        height: 36px;
        font-size: 20px;
        color: var(--fg-2);
      }
      .on-icon {
        position: absolute;
        top: -2px;
        left: 18px;
      }
    `,
  ],
})
export class DispBadgePage {
  protected readonly tone = signal<RubyTone>('neutral');
  protected readonly max = signal(99);
  protected readonly maxOptions = [9, 99, 999].map((value) => ({ value, label: `${value}` }));
  protected readonly tones: Array<{ tone: RubyTone; label: string }> = [
    { tone: 'neutral', label: 'Draft' },
    { tone: 'accent', label: 'New' },
    { tone: 'success', label: 'Live' },
    { tone: 'warning', label: 'Building' },
    { tone: 'info', label: 'Queued' },
    { tone: 'danger', label: 'Failed' },
  ];
  protected readonly toneOptions = pickOptions<RubyTone>([
    'neutral',
    'accent',
    'success',
    'warning',
    'info',
    'danger',
  ]);
  protected readonly rubyBell = rubyBell;
}
