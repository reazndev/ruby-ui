import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { NgpSeparator } from 'ng-primitives/separator';

/**
 * A 1px hairline divider. Use rarely: spacing should do the separating first.
 *
 *   <ruby-separator />
 *   <ruby-separator orientation="vertical" />
 */
@Component({
  selector: 'ruby-separator',
  template: '',
  hostDirectives: [{ directive: NgpSeparator, inputs: ['ngpSeparatorOrientation: orientation'] }],
  host: { class: 'ruby-separator' },
  styles: `
    .ruby-separator {
      --sep-line: var(--row-line);
      flex: none;
      align-self: stretch;
      display: block;
      background: var(--sep-line);
    }
    .ruby-separator[data-orientation='horizontal'] { height: 1px; }
    .ruby-separator[data-orientation='vertical'] { width: 1px; }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubySeparator {}
