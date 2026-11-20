import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Prints a form value under a demo, so the forms wiring is visible. */
@Component({
  selector: 'sc-readout',
  imports: [JsonPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<code>{{ value() | json }}</code>`,
  styles: `
    :host { display: block; min-width: 0; }
    code {
      display: block;
      overflow-wrap: anywhere;
      color: var(--fg-3);
      font: 12px/1.5 ui-monospace, 'SF Mono', Menlo, monospace;
    }
  `,
})
export class ScReadout {
  readonly value = input<unknown>();
}
