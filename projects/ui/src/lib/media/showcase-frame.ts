import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, input, signal } from '@angular/core';
import { RubyButton } from '../actions/button';
import { RubyCodeBlock } from '../data/code-block';
import { RubyCodeLang } from '../data/highlight';
import { RubyAnimateHeight } from '../effects/animate-height';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { rubyCode } from '../icons/icons';
import { cornerNotchShape } from '../layout/kinds';
import { RubyTabsImports } from '../navigation/tabs/tabs';

/**
 * - `tabs`: Preview and Code tabs; the active one melts into the stage with inverted corners.
 * - `drawer`: the stage keeps a Code button in a notch at its bottom-right corner; the code
 *   opens below, the stage's height animating.
 * - `split`: preview and code side by side, stacked on narrow screens.
 */
export type RubyShowcaseLook = 'tabs' | 'drawer' | 'split';

const notch = cornerNotchShape('bottom-right');

/**
 * A stage that shows a live component, with its source a tab or a button away. Used by the docs.
 *
 *   <ruby-showcase-frame [code]="source" lang="html"><button rubyButton>Save</button></ruby-showcase-frame>
 */
@Component({
  selector: 'ruby-showcase-frame',
  imports: [NgTemplateOutlet, RubyTabsImports, RubyCodeBlock, RubyButton, RubyShape, RubyLayer, RubyAnimateHeight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-showcase-frame', '[attr.data-look]': 'look()' },
  template: `
    <ng-template #preview><ng-content /></ng-template>
    <ng-template #source><ruby-code-block [code]="code()" [lang]="lang()" [filename]="filename()" /></ng-template>
    @switch (look()) {
      @case ('tabs') {
        <ruby-tabs [(value)]="tab">
          <ruby-tab-list aria-label="View">
            <button rubyTab value="preview">Preview</button>
            <button rubyTab value="code">Code</button>
          </ruby-tab-list>
          <div rubyTabPanel value="preview" class="ruby-sf-stage"><ng-container [ngTemplateOutlet]="preview" /></div>
          <div rubyTabPanel value="code" class="ruby-sf-code"><ng-container [ngTemplateOutlet]="source" /></div>
        </ruby-tabs>
      }
      @case ('drawer') {
        <div class="ruby-sf-stage" [rubyShape]="notch" [rubyShapeTarget]="toggle" rubyLayer="-1">
          <ng-container [ngTemplateOutlet]="preview" />
          <span #toggle class="ruby-sf-toggle">
            <button rubyButton size="sm" [icon]="codeIcon" [attr.aria-expanded]="open()" (click)="open.set(!open())">Code</button>
          </span>
        </div>
        <div class="ruby-sf-drawer" rubyAnimateHeight>
          @if (open()) {
            <div class="ruby-sf-drawer-code"><ng-container [ngTemplateOutlet]="source" /></div>
          }
        </div>
      }
      @case ('split') {
        <div class="ruby-sf-split">
          <div class="ruby-sf-stage" rubyShape rubyLayer="-1"><ng-container [ngTemplateOutlet]="preview" /></div>
          <ng-container [ngTemplateOutlet]="source" />
        </div>
      }
    }
  `,
  styleUrl: './showcase-frame.scss',
})
export class RubyShowcaseFrame {
  readonly look = input<RubyShowcaseLook>('tabs');
  /** The source shown in the code view. */
  readonly code = input.required<string>();
  readonly lang = input<RubyCodeLang>('html');
  readonly filename = input<string>();

  protected readonly tab = signal('preview');
  protected readonly open = signal(false);
  protected readonly notch = notch;
  protected readonly codeIcon = rubyCode;
}
