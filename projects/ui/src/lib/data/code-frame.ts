import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, computed, input, viewChild } from '@angular/core';
import { RuCopyButton } from '../actions/copy-button';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { ShapeKind, rectShape } from '../foundations/shape/kinds';
import { RuIcon, ruFile } from '../icons';
import { fileTabShape } from './kinds';
import { RuScrollFade } from '../layout/scroll-fade';

/**
 * The −2 well that code blocks and diff views sit in: the file name is a tab joined to the well
 * with a concave corner, a copy button sits top right and the body scrolls.
 *
 *   <ru-code-frame filename="app.ts" [copy]="source">…lines…</ru-code-frame>
 */
@Component({
  selector: 'ru-code-frame',
  imports: [RuShape, RuLayer, RuIcon, RuCopyButton, RuScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-code-frame' },
  template: `
    <div class="ru-code-well" [ruShape]="kind()" [ruShapeTarget]="name()" ruLayer="-2">
      @if (filename()) {
        <span class="ru-code-name" #name><ru-icon [icon]="fileIcon" />{{ filename() }}</span>
      }
      @if (copy() !== undefined) {
        <button ruCopyButton class="ru-code-copy" size="sm" [value]="copy()!" aria-label="Copy code"></button>
      }
      <!-- Chrome makes an overflowing body a Tab stop; the group name tells what that stop is. -->
      <div class="ru-code-body" ruScrollFade role="group" [attr.aria-label]="filename() || 'Code'"><ng-content /></div>
    </div>
  `,
  styleUrl: './code.scss',
})
export class RuCodeFrame {
  readonly filename = input<string>();
  /** Text the copy button copies; leave unset for no copy button. */
  readonly copy = input<string>();

  protected readonly fileIcon = ruFile;
  protected readonly name = viewChild<ElementRef<HTMLElement>>('name');
  protected readonly kind = computed<ShapeKind>(() => (this.filename() ? fileTabShape : rectShape));
}
