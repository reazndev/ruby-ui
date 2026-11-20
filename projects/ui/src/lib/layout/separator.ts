import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { NgpSeparator } from 'ng-primitives/separator';

/**
 * A 1px hairline divider. Use rarely: spacing should do the separating first.
 *
 *   <ru-separator />
 *   <ru-separator orientation="vertical" />
 */
@Component({
  selector: 'ru-separator',
  template: '',
  hostDirectives: [{ directive: NgpSeparator, inputs: ['ngpSeparatorOrientation: orientation'] }],
  host: { class: 'ru-separator' },
  styles: `
    .ru-separator {
      --sep-line: var(--row-line);
      flex: none;
      align-self: stretch;
      display: block;
      background: var(--sep-line);
    }
    .ru-separator[data-orientation='horizontal'] { height: 1px; }
    .ru-separator[data-orientation='vertical'] { width: 1px; }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuSeparator {}
