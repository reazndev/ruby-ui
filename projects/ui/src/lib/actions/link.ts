import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  inject,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { watchUnderline } from './link-underline';
import { rubyArrowUpRight, RubyIcon } from '../icons';

/**
 * A text link with a faint underline that darkens on hover. `external` adds a trailing arrow and opens
 * a new tab safely.
 *
 *   <a rubyLink href="/changelog">Changelog</a>
 *   <a rubyLink href="https://angular.dev" external>Angular</a>
 */
@Component({
  selector: 'a[rubyLink]',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-link',
    '[attr.target]': 'external() ? "_blank" : target()',
    '[attr.rel]':
      'external() ? "noopener noreferrer" : (rel() ?? (target() === "_blank" ? "noopener noreferrer" : null))',
  },
  template: `
    <span class="ruby-link-text">
      <span #label><ng-content /></span>
      <svg
        class="ruby-link-line"
        aria-hidden="true"
        focusable="false"
      >
        <path #line />
      </svg>
    </span>
    @if (external()) {
      <ruby-icon
        class="ruby-link-arrow"
        [icon]="arrow"
      />
    }
  `,
  styleUrl: './link.scss',
})
export class RubyLink {
  readonly target = input<string | null>(null);
  readonly rel = input<string | null>(null);
  readonly external = input(false, { transform: booleanAttribute });
  protected readonly arrow = rubyArrowUpRight;
  private readonly label = viewChild.required<ElementRef<HTMLElement>>('label');
  private readonly line = viewChild.required<ElementRef<SVGPathElement>>('line');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() =>
      watchUnderline(this.label().nativeElement, this.line().nativeElement, destroyRef),
    );
  }
}
