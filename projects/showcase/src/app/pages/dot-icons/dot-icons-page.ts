import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DOT_ICON_NAMES, DotIconName, DotShape, DotTransitionName, RuDotIcon, RuHoverZone, RuInteractive } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { DOT_COLORS, TWEAK_IMPORTS, every } from '../dot-kit/dot-kit';

const TRANSITIONS: DotTransitionName[] = ['auto', 'touch', 'dissolve', 'wave', 'scanline', 'travel'];

@Component({
  selector: 'sc-dot-icons-page',
  imports: [SC_KIT, RuDotIcon, RuInteractive, RuHoverZone, TWEAK_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Pixel icons" [lede]="names.length + ' icons on one 9×9 grid, so any icon morphs into any other.'">
      <sc-versions>
        <sc-version name="Dissolve" label="default">
          <ru-dot-icon [name]="current()" [dot]="9" />
        </sc-version>
        <sc-version name="Travel" label='transition="travel"'>
          <ru-dot-icon [name]="current()" [dot]="9" transition="travel" />
        </sc-version>
        <sc-version name="Scanline" label='transition="scanline"'>
          <ru-dot-icon [name]="current()" [dot]="9" transition="scanline" [color]="3" />
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="tweak">
          <ru-dot-icon [name]="current()" [dot]="dot()" [shape]="shape()" [color]="color()" [transition]="transition() ?? 'auto'" />
          <div class="tweak-controls">
            <ru-select [options]="transitionOptions" [(value)]="transition" aria-label="Transition" />
            <ru-segmented [value]="color()" (valueChange)="color.set($event ?? 0)" aria-label="Color">
              @for (c of colors; track c) {
                <button [ruToggle]="$index">{{ c }}</button>
              }
            </ru-segmented>
            <ru-segmented [value]="shape()" (valueChange)="shape.set($event ?? 'round')" aria-label="Shape">
              <button ruToggle="round">Round</button>
              <button ruToggle="square">Square</button>
            </ru-segmented>
            <sc-tweak-slider label="Dot" [min]="2" [max]="12" [(value)]="dot" />
          </div>
        </div>
      </sc-section>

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
  styleUrl: '../dot-kit/_tweak.scss',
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
  protected readonly current = signal<DotIconName>('heart');
  protected readonly colors = DOT_COLORS;
  protected readonly transitionOptions = TRANSITIONS.map((value) => ({ value, label: value }));
  protected readonly transition = signal<DotTransitionName | undefined>('auto');
  protected readonly color = signal(0);
  protected readonly shape = signal<DotShape>('round');
  protected readonly dot = signal(9);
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
