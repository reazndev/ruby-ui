import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DOT_FONT_3X5, DOT_FONT_5X7, DotShape, DotTransitionName, RuDotText } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { DOT_COLORS, TWEAK_IMPORTS, every } from '../dot-kit/dot-kit';

const TRANSITIONS: DotTransitionName[] = ['auto', 'touch', 'dissolve', 'wave', 'scanline', 'travel'];

const WORDS = ['HELLO', 'RUBY UI', '12:45', 'SYNC', 'DONE!'];

/** Splits a string into lines of `n` characters. */
const lines = (s: string, n: number) => Array.from({ length: Math.ceil(s.length / n) }, (_, i) => s.slice(i * n, i * n + n));

@Component({
  selector: 'sc-dot-text-page',
  imports: [SC_KIT, RuDotText, TWEAK_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dot text" lede="A 5×7 dot font. Changes animate per dot. Click a word to change it from the pointer.">
      <sc-versions>
        <sc-version name="Dissolve" label="default">
          <ru-dot-text [text]="word()" [cells]="7" align="center" [dot]="5" (click)="next()" />
        </sc-version>
        <sc-version name="Travel" label='transition="travel"'>
          <ru-dot-text [text]="word()" [cells]="7" align="center" [dot]="5" transition="travel" (click)="next()" />
        </sc-version>
        <sc-version name="Scanline" label='transition="scanline"'>
          <ru-dot-text [text]="word()" [cells]="7" align="center" [dot]="5" transition="scanline" [color]="3" (click)="next()" />
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="tweak">
          <ru-dot-text
            [text]="word()"
            [cells]="7"
            [font]="font()"
            [align]="align()"
            [color]="color()"
            [transition]="transition() ?? 'auto'"
            [dot]="dot()"
            [shape]="shape()"
            (click)="next()"
          />
          <div class="tweak-controls">
            <ru-field class="text"><input ruInput aria-label="Text" maxlength="7" [value]="word()" (input)="type($any($event.target).value)" /></ru-field>
            <ru-select [options]="transitionOptions" [(value)]="transition" aria-label="Transition" />
            <ru-segmented [value]="font()" (valueChange)="font.set($event ?? '5x7')" aria-label="Font">
              <button ruToggle="5x7">5 × 7</button>
              <button ruToggle="3x5">3 × 5</button>
            </ru-segmented>
            <ru-segmented [value]="align()" (valueChange)="align.set($event ?? 'center')" aria-label="Align">
              <button ruToggle="start">Start</button>
              <button ruToggle="center">Center</button>
              <button ruToggle="end">End</button>
            </ru-segmented>
            <ru-segmented [value]="color()" (valueChange)="color.set($event ?? 0)" aria-label="Color">
              @for (c of colors; track c) {
                <button [ruToggle]="$index">{{ c }}</button>
              }
            </ru-segmented>
            <ru-segmented [value]="shape()" (valueChange)="shape.set($event ?? 'round')" aria-label="Shape">
              <button ruToggle="round">Round</button>
              <button ruToggle="square">Square</button>
            </ru-segmented>
            <sc-tweak-slider label="Dot" [min]="2" [max]="8" [(value)]="dot" />
          </div>
        </div>
      </sc-section>

      <sc-section title="5 × 7">
        <div class="set">
          @for (line of big; track $index) {
            <ru-dot-text [text]="line" [dot]="3" [color]="3" />
          }
        </div>
      </sc-section>

      <sc-section title="3 × 5">
        <ru-dot-text [text]="small" font="3x5" [dot]="3" [color]="3" />
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../dot-kit/_tweak.scss',
  styles: `
    .set { display: flex; flex-direction: column; gap: 10px; }
    .text { width: 140px; }
    .text input { text-transform: uppercase; }
  `,
})
export class DotTextPage {
  protected readonly big = lines(Object.keys(DOT_FONT_5X7.glyphs).filter((c) => c !== ' ').join(''), 13);
  protected readonly small = Object.keys(DOT_FONT_3X5.glyphs).join('');
  protected readonly colors = DOT_COLORS;
  protected readonly transitionOptions = TRANSITIONS.map((value) => ({ value, label: value }));
  protected readonly transition = signal<DotTransitionName | undefined>('auto');
  protected readonly font = signal<'5x7' | '3x5'>('5x7');
  protected readonly align = signal<'start' | 'center' | 'end'>('center');
  protected readonly color = signal(0);
  protected readonly shape = signal<DotShape>('round');
  protected readonly dot = signal(5);
  private readonly index = signal(0);
  /** Typed text; the words stop cycling once there is some. */
  private readonly typed = signal('');
  protected readonly word = computed(() => this.typed() || WORDS[this.index()]);

  constructor() {
    every(2200, () => this.typed() || this.next());
  }

  protected next(): void {
    this.index.update((i) => (i + 1) % WORDS.length);
  }

  protected type(text: string): void {
    this.typed.set(text.toUpperCase());
  }
}
