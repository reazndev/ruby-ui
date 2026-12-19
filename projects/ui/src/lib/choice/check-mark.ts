import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { RubyControlShape } from '../foundations/shape/control-shape';

/** A decorative mark. Focus and selection belong to the checkbox or row around it. */
@Component({
  selector: 'ruby-check-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [RubyControlShape],
  host: {
    'aria-hidden': 'true',
    '[attr.data-layer]': 'bare() ? null : -1',
    '[attr.data-bare]': 'bare() ? "" : null',
    '[attr.data-checked]': 'checked() ? "" : null',
    '[attr.data-indeterminate]': 'indeterminate() ? "" : null',
  },
  template: `
    <svg
      class="mark"
      viewBox="0 0 18 18"
      aria-hidden="true"
      focusable="false"
    >
      <path
        class="tick"
        pathLength="1"
        d="M5 9.3 7.6 11.9 13 6.2"
      />
      <path
        class="dash"
        pathLength="1"
        d="M5.5 9h7"
      />
    </svg>
  `,
  styleUrl: './check-mark.scss',
})
export class RubyCheckMark {
  readonly checked = input.required<boolean>();
  readonly indeterminate = input(false);
  readonly bare = input(false);
}
