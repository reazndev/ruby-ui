import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DOT_FONT_3X5, DOT_FONT_5X7, RuDotText } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { every } from '../dot-kit/dot-kit';

const WORDS = ['HELLO', 'RUBY UI', '12:45', 'SYNC', 'DONE!'];

/** Splits a string into lines of `n` characters. */
const lines = (s: string, n: number) => Array.from({ length: Math.ceil(s.length / n) }, (_, i) => s.slice(i * n, i * n + n));

@Component({
  selector: 'sc-dot-text-page',
  imports: [SC_KIT, RuDotText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dot text" lede="A 5×7 dot font. Changes animate per dot. Click a word to change it from the pointer.">
      <sc-versions>
        <sc-version name="Dissolve" label="default; from touch when a pointer changed it">
          <ru-dot-text [text]="word()" [cells]="7" align="center" [dot]="5" (click)="next()" />
        </sc-version>
        <sc-version name="Travel" label='transition="travel"'>
          <ru-dot-text [text]="word()" [cells]="7" align="center" [dot]="5" transition="travel" (click)="next()" />
        </sc-version>
        <sc-version name="Scanline" label='transition="scanline"'>
          <ru-dot-text [text]="word()" [cells]="7" align="center" [dot]="5" transition="scanline" [color]="3" (click)="next()" />
        </sc-version>
      </sc-versions>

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
  styles: `
    .set { display: flex; flex-direction: column; gap: 10px; }
  `,
})
export class DotTextPage {
  protected readonly big = lines(Object.keys(DOT_FONT_5X7.glyphs).filter((c) => c !== ' ').join(''), 13);
  protected readonly small = Object.keys(DOT_FONT_3X5.glyphs).join('');
  private readonly index = signal(0);
  protected readonly word = computed(() => WORDS[this.index()]);

  constructor() {
    every(2200, () => this.next());
  }

  protected next(): void {
    this.index.update((i) => (i + 1) % WORDS.length);
  }
}
