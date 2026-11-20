import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DotFrame, DotLoop, DotTransitionName, RuDotMatrix, dotIcon, dotText } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { every } from '../dot-kit/dot-kit';

const COLS = 29;
const ROWS = 9;

const FRAMES = [
  new DotFrame(COLS, ROWS).draw(dotText('HELLO'), 0, 1),
  new DotFrame(COLS, ROWS).draw(dotIcon('heart', 0), 0, 0).draw(dotIcon('star', 2), 10, 0).draw(dotIcon('bolt', 1), 20, 0),
  DotFrame.of(COLS, ROWS, (x, y) => (Math.abs(y - 4 - 3.4 * Math.sin(x / 4.6)) < 0.75 ? [1, 3] : 0)),
];

/** All 2048 dots move at once, to show the engine holds 60fps. */
const PLASMA: DotLoop = {
  cols: 64,
  rows: 32,
  still: 2,
  frame: (t, out) => {
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 64; x++) {
        const v =
          Math.sin(x / 6 + t) + Math.sin(y / 4.5 + t * 0.7) + Math.sin((x + y) / 9 - t * 1.3) + Math.sin(Math.hypot(x - 32, y - 16) / 5 - t * 1.6);
        const n = (v + 4) / 8;
        out.set(x, y, n ** 2.4 * 1.6, n > 0.7 ? 2 : n > 0.5 ? 0 : 1);
      }
    }
  },
};

@Component({
  selector: 'sc-dot-matrix-page',
  imports: [SC_KIT, RuDotMatrix],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Dot matrix"
      lede="Equal dots, each one animated on its own. Click a grid: by default the change ripples out from the pointer; the timer's changes dissolve."
    >
      <sc-versions>
        @for (v of transitions; track v.transition) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-dot-matrix [cols]="cols" [rows]="rows" [dot]="6" [frame]="frames[index()]" [transition]="v.transition" (click)="advance()" />
          </sc-version>
        }
      </sc-versions>

      <sc-section title="64 × 32">
        <ru-dot-matrix class="wide" [cols]="64" [rows]="32" [dot]="narrow ? 3 : 7" [gap]="narrow ? 2 : 3" [loop]="plasma" />
      </sc-section>

      <sc-section title="Square">
        <ru-dot-matrix [cols]="cols" [rows]="rows" [dot]="6" [gap]="2" shape="square" [frame]="frames[index()]" transition="wave" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    ru-dot-matrix { cursor: pointer; }
    .wide { cursor: default; }
  `,
})
export class DotMatrixPage {
  protected readonly cols = COLS;
  protected readonly rows = ROWS;
  protected readonly frames = FRAMES;
  protected readonly plasma = PLASMA;
  protected readonly narrow = typeof matchMedia === 'function' && matchMedia('(max-width: 720px)').matches;
  protected readonly transitions: { name: string; label: string; transition: DotTransitionName }[] = [
    { name: 'Auto', label: 'default: from touch on a pointer, else dissolve', transition: 'auto' },
    { name: 'From touch', label: 'transition="touch"', transition: 'touch' },
    { name: 'Dissolve', label: 'transition="dissolve"', transition: 'dissolve' },
    { name: 'Wave', label: 'transition="wave"', transition: 'wave' },
    { name: 'Scanline', label: 'transition="scanline"', transition: 'scanline' },
    { name: 'Travel', label: 'transition="travel"', transition: 'travel' },
  ];
  protected readonly index = signal(0);

  constructor() {
    every(2600, () => this.advance());
  }

  protected advance(): void {
    this.index.update((i) => (i + 1) % FRAMES.length);
  }
}
