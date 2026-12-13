import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyPaint } from '@reazndev/ruby-ui';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { rubyUpload } from '@reazndev/ruby-ui/icons';
import { RubySurface } from '@reazndev/ruby-ui/layout';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-surface-page',
  imports: [LAY_IMPORTS, RubySurface, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Surface and well" lede="Any box on a layer, drawn by the shape engine.">
      <sc-section title="Surface">
        @for (l of layers; track l.n) {
          <div class="tile" [rubySurface]="l.n" [paint]="l.n === 1 ? paint() : 'float'" [class.on-primary]="l.n === 1 && paint() === 'primary'">
            <b>{{ l.n > 0 ? '+' + l.n : l.n }}</b>
            <span class="s">{{ l.name }}</span>
          </div>
        }
      </sc-section>

      <sc-section title="Raised paint">
        <ruby-segmented [value]="paint()" (valueChange)="paint.set($event ?? 'float')" aria-label="paint">
          <button rubyToggle="float">Float</button>
          <button rubyToggle="control">Control</button>
          <button rubyToggle="primary">Primary</button>
        </ruby-segmented>
      </sc-section>

      <sc-section title="Well">
        <div rubySurface="-1" class="drop">
          <ruby-icon class="drop-icon" [icon]="rubyUpload" />
          <span class="m">Drop files</span>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .tile { display: grid; align-content: space-between; width: 120px; height: 104px; padding: 12px; box-sizing: border-box; border-radius: 14px; }
      .on-primary { color: var(--pri-fg); }
      .on-primary .s { color: inherit; opacity: 0.8; }
      .tile b { font-size: 18px; font-weight: 650; font-variant-numeric: tabular-nums; }
      .drop { display: grid; padding: 6px; place-items: center; gap: 6px; width: min(100%, 280px); height: 140px; box-sizing: border-box; }
      .drop-icon { font-size: 22px; color: var(--fg-3); }
    `,
  ],
})
export class LaySurfacePage {
  protected readonly layers = [
    { n: -2, name: 'Well in a card' },
    { n: -1, name: 'Card' },
    { n: 0, name: 'Ground' },
    { n: 1, name: 'Float' },
  ];
  protected readonly rubyUpload = rubyUpload;
  protected readonly paint = signal<RubyPaint>('float');
}
