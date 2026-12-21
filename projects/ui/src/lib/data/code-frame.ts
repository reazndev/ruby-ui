import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  type ElementRef,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { fileTabShape } from './kinds';
import { languageIconFor } from './language-icons';
import { RubyCopyButton } from '../actions/copy-button';
import { rectShape, type ShapeKind } from '../foundations/shape/kinds';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { nonEmpty } from '../foundations/text';
import { rubyFile, RubyIcon } from '../icons';
import { RubyScrollFade } from '../layout/scroll-fade';
import { injectRubyLabels } from '../services/labels';

/**
 * Content for the file tab in place of the file name, such as a menu trigger that switches the
 * code: `<button rubyCodeTab …>bun</button>`.
 */
@Directive({ selector: '[rubyCodeTab]', host: { class: 'ruby-code-tab' } })
export class RubyCodeTab {}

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
      rubyLayer="-1"
    >
      @if (tabbed()) {
        <span
          class="ruby-code-name"
          #name
          ><ng-content select="[rubyCodeTab]"
        /></span>
      } @else if (filename()) {
        <span
          class="ruby-code-name"
          #name
        >
          @if (language(); as lang) {
            <svg
              class="ruby-code-lang"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <path
                [attr.d]="lang.path"
                [style.fill]="lang.color"
              />
            </svg>
          } @else {
            <ruby-icon [icon]="fileIcon" />
          }
          <span class="ruby-code-name-text">{{ filename() }}</span></span
        >
      }
      @if (copy() !== undefined) {
        <button
          rubyCopyButton
          class="ruby-code-copy"
          size="sm"
          [value]="copy()!"
          [attr.aria-label]="labels.copyCode"
        ></button>
      }
      <div
        class="ruby-code-body"
        rubyScrollFade
        #fade="rubyScrollFade"
        [attr.tabindex]="fade.start() || fade.end() ? 0 : null"
        role="group"
        [attr.aria-label]="filename() || labels.code"
        ><ng-content
      /></div>
    </div>
  `,
  styleUrl: './code.scss',
})
export class RubyCodeFrame {
  protected readonly labels = injectRubyLabels();
  readonly filename = input<string>();
  /** Text the copy button copies; leave unset for no copy button. */
  readonly copy = input<string>();
  /** Shows the language's logo in the file tab, picked from the file extension. Off, or for an unknown type: a plain file icon. */
  readonly languageIcon = input(true, { transform: booleanAttribute });
  /** Set by a wrapper that projects a `[rubyCodeTab]` element on to this frame. */
  readonly tab = input(false, { transform: booleanAttribute });
  private readonly tabContent = contentChild(RubyCodeTab);
  protected readonly tabbed = computed(() => this.tab() || this.tabContent() !== undefined);

  protected readonly fileIcon = rubyFile;
  protected readonly language = computed(() => {
    const filename = this.filename();
    return filename !== undefined && filename !== '' && this.languageIcon()
      ? languageIconFor(filename)
      : null;
  });
  protected readonly name = viewChild<ElementRef<HTMLElement>>('name');
  protected readonly kind = computed<ShapeKind>(() =>
    this.tabbed() || nonEmpty(this.filename()) !== undefined ? fileTabShape : rectShape,
  );
}
