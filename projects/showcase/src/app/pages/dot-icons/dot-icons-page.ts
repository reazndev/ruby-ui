import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DOT_ICON_NAMES, DOT_ORDER, DotIconName, RuDotIcon, RuHoverZone, RuInteractive } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { every } from '../dot-kit/dot-kit';

@Component({
  selector: 'sc-dot-icons-page',
  imports: [SC_KIT, RuDotIcon, RuInteractive, RuHoverZone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Pixel icons" [lede]="names.length + ' icons on one 9×9 grid, so any icon morphs into any other.'">
      <sc-versions>
        <sc-version name="A" label="Travel">
          <ru-dot-icon [name]="current()" [dot]="9" />
        </sc-version>
        <sc-version name="B" label="Dissolve">
          <ru-dot-icon [name]="current()" [dot]="9" morph="fade" />
        </sc-version>
        <sc-version name="C" label="Scanline">
          <ru-dot-icon [name]="current()" [dot]="9" morph="fade" [order]="scan" [color]="3" />
        </sc-version>
      </sc-versions>

      <sc-section title="Set">
        <div class="grid" ruHoverZone=".tile">
          @for (name of names; track name) {
            <button
              class="tile"
              ruInteractive
              [class.on]="name === current()"
              [attr.aria-pressed]="name === current()"
              [title]="name"
              (click)="pick(name)"
            >
              <ru-dot-icon [name]="name" [dot]="3" [gap]="1" [color]="name === current() ? 0 : 3" />
            </button>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .grid { display: grid; grid-template-columns: repeat(auto-fill, 52px); gap: 4px; width: 100%; }
    .tile {
      display: grid;
      place-items: center;
      height: 52px;
      padding: 0;
      border: 0;
      border-radius: var(--r);
      background: transparent;
      cursor: pointer;
      transition: background-color var(--t-hover) var(--ease-out), transform var(--t-move) var(--ease-spring);
    }
    .tile:is([data-hover], [data-hot]) { background: var(--hover-fill); }
  `,
})
export class DotIconsPage {
  protected readonly names = DOT_ICON_NAMES;
  protected readonly scan = DOT_ORDER.scan;
  protected readonly current = signal<DotIconName>('heart');
  private auto = true;

  constructor() {
    every(1800, () => {
      if (!this.auto) return;
      const i = DOT_ICON_NAMES.indexOf(this.current());
      this.current.set(DOT_ICON_NAMES[(i + 1) % DOT_ICON_NAMES.length]);
    });
  }

  protected pick(name: DotIconName): void {
    this.auto = false;
    this.current.set(name);
  }
}
