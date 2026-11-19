import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';

/** ASCII drawings for the state views. */
export const RU_ASCII_DRAWINGS = {
  empty: [
    '    _____________',
    '   /            /|',
    '  /____________/ |',
    '  |  ________  | |',
    '  | |________| | /',
    '  |____________|/',
  ].join('\n'),
  error: [
    '        ___              ___',
    '  =====|   |-.        .-|   |=====',
    '       |___|-\'   ~~   \'-|___|',
  ].join('\n'),
  notFound: [
    ' _  _    ___   _  _',
    '| || |  / _ \\ | || |',
    '| || |_| | | || || |_',
    '|__   _| | | ||__   _|',
    '   | | | |_| |   | |',
    '   |_|  \\___/    |_|',
  ].join('\n'),
} as const;

/**
 * Monospaced ASCII art that draws itself in line by line, top to bottom. Decorative: hidden from
 * screen readers. At Instant it shows at once.
 *
 *   <ru-ascii-drawing ruStateArt [art]="RU_ASCII_DRAWINGS.empty" />
 */
@Component({
  selector: 'ru-ascii-drawing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-ascii-drawing', 'aria-hidden': 'true' },
  template: `@for (line of lines(); track $index) {<span class="ru-ascii-row" [style.--i]="$index">{{ line }}</span>}`,
  styles: `
    .ru-ascii-drawing {
      display: flex;
      flex-direction: column;
      margin: 0;
      color: var(--fg-3);
      font: 500 12px/1.25 var(--font-mono, ui-monospace, 'SF Mono', Menlo, Consolas, monospace);
      white-space: pre;
    }
    .ru-ascii-row {
      min-height: 1.25em;
      animation: ru-ascii-draw var(--t-move) steps(4, end) backwards;
      animation-delay: calc(var(--t-press) * var(--i));
    }
    @keyframes ru-ascii-draw {
      from { clip-path: inset(0 100% 0 0); }
    }
  `,
})
export class RuAsciiDrawing {
  readonly art = input.required<string>();
  protected readonly lines = computed(() => this.art().split('\n'));
}
