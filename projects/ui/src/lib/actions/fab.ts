import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  model,
  PLATFORM_ID,
  ViewEncapsulation,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';

import { RubyButtonBody, RubyButtonFace } from './button-surface';
import { trackScrollDirection } from '../foundations/interactions/scroll-direction';
import { RubyShape } from '../foundations/shape/shape';
import { type RubyIconData } from '../icons';

/**
 * A floating primary button on layer +1, fixed at the bottom inline end by default (position it with
 * CSS). On scroll down its label folds away and it becomes a round icon button; scrolling up
 * unfolds it. Bind `[(tucked)]` to read or drive the folded state. Give it an `aria-label` when
 * it has no text.
 *
 *   <button rubyFab [icon]="rubyPencil" [scrollTarget]="feed">Compose</button>
 *   <button rubyFab [icon]="rubyPencil" aria-label="Compose"></button>
 */
@Component({
  selector: 'button[rubyFab]',
  imports: [RubyButtonBody],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RubyShape],
  host: {
    class: 'ruby-fab',
    type: 'button',
    '[attr.data-tucked]': 'tucked() ? "" : null',
  },
  template: `
    <span
      rubyButtonBody
      [icon]="icon()"
    >
      <span class="ruby-fab-slot"
        ><span class="ruby-fab-label ruby-btn-label"><ng-content /></span
      ></span>
    </span>
  `,
  styleUrl: './fab.scss',
})
export class RubyFab extends RubyButtonFace {
  readonly icon = input.required<RubyIconData>();
  /** The element that scrolls; the window when null. */
  readonly scrollTarget = input<HTMLElement | null>(null);
  /** Folded into a circle; updated automatically as `scrollTarget` scrolls. */
  readonly tucked = model(false);

  constructor() {
    super();
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    effect((onCleanup) => {
      onCleanup(
        trackScrollDirection(this.scrollTarget() ?? window, (down) => this.tucked.set(down)),
      );
    });
  }

  protected readonly size = (): null => null;
  protected readonly faceVariant = () => 'primary' as const;
}
