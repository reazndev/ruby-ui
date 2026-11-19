import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { NgpSeparator } from 'ng-primitives/separator';

/**
 * - `line`: a 1px hairline.
 * - `groove`: an engraved line, a shade with a highlight under it (lowkey 3D).
 * - `fade`: a hairline that fades out at both ends.
 */
export type RuSeparatorVariant = 'line' | 'groove' | 'fade';

/**
 * A divider. Use rarely: spacing should do the separating first.
 *
 *   <ru-separator />
 *   <ru-separator orientation="vertical" variant="groove" />
 */
@Component({
  selector: 'ru-separator',
  template: '',
  hostDirectives: [{ directive: NgpSeparator, inputs: ['ngpSeparatorOrientation: orientation'] }],
  host: { class: 'ru-separator', '[attr.data-variant]': 'variant()' },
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

    .ru-separator[data-variant='groove'] {
      background: linear-gradient(var(--_dir, 180deg), var(--sep-line) 50%, var(--p1-hl) 50%);
    }
    .ru-separator[data-variant='groove'][data-orientation='horizontal'] { height: 2px; }
    .ru-separator[data-variant='groove'][data-orientation='vertical'] { width: 2px; --_dir: 90deg; }

    .ru-separator[data-variant='fade'] {
      background: linear-gradient(var(--_dir, 90deg), transparent, var(--sep-line) 30% 70%, transparent);
    }
    .ru-separator[data-variant='fade'][data-orientation='vertical'] { --_dir: 180deg; }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuSeparator {
  readonly variant = input<RuSeparatorVariant>('line');
}
