import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, computed, input, viewChild } from '@angular/core';
import { RuCopyButton } from '../actions/copy-button';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { ShapeKind, badgeNotchShape, notchShape, rectShape } from '../foundations/shape/kinds';
import { RuIcon, ruFile } from '../icons';
import { fileTabShape } from './kinds';
import { RuScrollFade } from './scroll-fade';

/**
 * - `tab`: the file name is a tab joined to the well with a concave corner.
 * - `pill`: the file name is a raised pill sitting in a notch cut from the well's corner.
 * - `notch`: the copy button sits in a notch cut from the top-right corner; the name is a quiet label.
 */
export type RuCodeFrameLook = 'tab' | 'pill' | 'notch';

/**
 * The −2 well that code blocks and diff views sit in: file name, copy button and a scrolling body.
 *
 *   <ru-code-frame filename="app.ts" [copy]="source">…lines…</ru-code-frame>
 */
@Component({
  selector: 'ru-code-frame',
  imports: [RuShape, RuLayer, RuIcon, RuCopyButton, RuScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-code-frame', '[attr.data-look]': 'look()' },
  template: `
    <div class="ru-code-well" [ruShape]="kind()" [ruShapeTarget]="target()" ruLayer="-2">
      @if (look() !== 'pill' && filename()) {
        <span class="ru-code-name" #name><ru-icon [icon]="fileIcon" />{{ filename() }}</span>
      }
      @if (copy() !== undefined) {
        <button
          #copyBtn
          ruCopyButton
          class="ru-code-copy"
          size="sm"
          [variant]="look() === 'notch' ? 'secondary' : 'ghost'"
          [value]="copy()!"
          aria-label="Copy code"
        ></button>
      }
      <!-- Chrome makes an overflowing body a Tab stop; the group name tells what that stop is. -->
      <div class="ru-code-body" ruScrollFade role="group" [attr.aria-label]="filename() || 'Code'"><ng-content /></div>
    </div>
    @if (look() === 'pill' && filename()) {
      <span class="ru-code-pill" #pill ruShape ruLayer="1" ruPaint="control"><ru-icon [icon]="fileIcon" />{{ filename() }}</span>
    }
  `,
  styleUrl: './code.scss',
})
export class RuCodeFrame {
  readonly filename = input<string>();
  /** Text the copy button copies; leave unset for no copy button. */
  readonly copy = input<string>();
  readonly look = input<RuCodeFrameLook>('tab');

  protected readonly fileIcon = ruFile;
  private readonly name = viewChild<ElementRef<HTMLElement>>('name');
  private readonly pill = viewChild<ElementRef<HTMLElement>>('pill');
  private readonly copyBtn = viewChild('copyBtn', { read: ElementRef<HTMLElement> });

  protected readonly kind = computed<ShapeKind>(() => {
    switch (this.look()) {
      case 'tab':
        return this.filename() ? fileTabShape : rectShape;
      case 'pill':
        return this.filename() ? badgeNotchShape : rectShape;
      case 'notch':
        return this.copy() !== undefined ? notchShape : rectShape;
    }
  });

  protected readonly target = computed(() => {
    switch (this.look()) {
      case 'tab':
        return this.name() ?? null;
      case 'pill':
        return this.pill() ?? null;
      case 'notch':
        return this.copyBtn() ?? null;
    }
  });
}
