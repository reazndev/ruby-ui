import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, computed, input, viewChild } from '@angular/core';
import { RubyCopyButton } from '../actions/copy-button';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { ShapeKind, rectShape } from '../foundations/shape/kinds';
import { RubyIcon, rubyFile } from '../icons';
import { fileTabShape } from './kinds';
import { RubyScrollFade } from '../layout/scroll-fade';
import { injectRubyLabels } from '../services/labels';

/**
 * The −1 well that code blocks and diff views sit in: the file name is a tab joined to the well
 * with a concave corner, a copy button sits top right and the body scrolls.
 *
 *   <ruby-code-frame filename="app.ts" [copy]="source">…lines…</ruby-code-frame>
 */
@Component({
  selector: 'ruby-code-frame',
  imports: [RubyShape, RubyLayer, RubyIcon, RubyCopyButton, RubyScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-code-frame' },
  template: `
    <div
      class="ruby-code-well"
      [rubyShape]="kind()"
      [rubyShapeTarget]="name()"
      rubyLayer="-1">
      @if (filename()) {
        <span class="ruby-code-name" #name><ruby-icon [icon]="fileIcon" />{{ filename() }}</span>
      }
      @if (copy() !== undefined) {
        <button
          rubyCopyButton
          class="ruby-code-copy"
          size="sm"
          [value]="copy()!"
          [attr.aria-label]="labels.copyCode"></button>
      }
      <!-- Chrome makes an overflowing body a Tab stop; the group name tells what that stop is. -->
      <div
        class="ruby-code-body"
        rubyScrollFade
        role="group"
        [attr.aria-label]="filename() || labels.code"><ng-content /></div>
    </div>
  `,
  styleUrl: './code.scss',
})
export class RubyCodeFrame {
  protected readonly labels = injectRubyLabels();
  readonly filename = input<string>();
  /** Text the copy button copies; leave unset for no copy button. */
  readonly copy = input<string>();

  protected readonly fileIcon = rubyFile;
  protected readonly name = viewChild<ElementRef<HTMLElement>>('name');
  protected readonly kind = computed<ShapeKind>(() => (this.filename() ? fileTabShape : rectShape));
}
