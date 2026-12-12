import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, input, signal } from '@angular/core';
import { RuButton } from '../actions/button';
import { RuCodeBlock } from '../data/code-block';
import { RuCodeLang } from '../data/highlight';
import { RuAnimateHeight } from '../effects/animate-height';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { ruCode } from '../icons/icons';
import { cornerNotchShape } from '../layout/kinds';
import { RU_TABS } from '../navigation/tabs/tabs';

/**
 * - `tabs`: Preview and Code tabs; the active one melts into the stage with inverted corners.
 * - `drawer`: the stage keeps a Code button in a notch at its bottom-right corner; the code
 *   opens below, the stage's height animating.
 * - `split`: preview and code side by side, stacked on narrow screens.
 */
export type RuShowcaseLook = 'tabs' | 'drawer' | 'split';

const notch = cornerNotchShape('bottom-right');

/**
 * A stage that shows a live component, with its source a tab or a button away. Used by the docs.
 *
 *   <ru-showcase-frame [code]="source" lang="html"><button ruButton>Save</button></ru-showcase-frame>
 */
@Component({
  selector: 'ru-showcase-frame',
  imports: [NgTemplateOutlet, RU_TABS, RuCodeBlock, RuButton, RuShape, RuLayer, RuAnimateHeight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-showcase-frame', '[attr.data-look]': 'look()' },
  template: `
    <ng-template #preview><ng-content /></ng-template>
    <ng-template #source><ru-code-block [code]="code()" [lang]="lang()" [filename]="filename()" /></ng-template>
    @switch (look()) {
      @case ('tabs') {
        <ru-tabs [(value)]="tab">
          <ru-tab-list aria-label="View">
            <button ruTab value="preview">Preview</button>
            <button ruTab value="code">Code</button>
          </ru-tab-list>
          <div ruTabPanel value="preview" class="ru-sf-stage"><ng-container [ngTemplateOutlet]="preview" /></div>
          <div ruTabPanel value="code" class="ru-sf-code"><ng-container [ngTemplateOutlet]="source" /></div>
        </ru-tabs>
      }
      @case ('drawer') {
        <div class="ru-sf-stage" [ruShape]="notch" [ruShapeTarget]="toggle" ruLayer="-1">
          <ng-container [ngTemplateOutlet]="preview" />
          <span #toggle class="ru-sf-toggle">
            <button ruButton size="sm" [icon]="codeIcon" [attr.aria-expanded]="open()" (click)="open.set(!open())">Code</button>
          </span>
        </div>
        <div class="ru-sf-drawer" ruAnimateHeight>
          @if (open()) {
            <div class="ru-sf-drawer-code"><ng-container [ngTemplateOutlet]="source" /></div>
          }
        </div>
      }
      @case ('split') {
        <div class="ru-sf-split">
          <div class="ru-sf-stage" ruShape ruLayer="-1"><ng-container [ngTemplateOutlet]="preview" /></div>
          <ng-container [ngTemplateOutlet]="source" />
        </div>
      }
    }
  `,
  styleUrl: './showcase-frame.scss',
})
export class RuShowcaseFrame {
  readonly look = input<RuShowcaseLook>('tabs');
  /** The source shown in the code view. */
  readonly code = input.required<string>();
  readonly lang = input<RuCodeLang>('html');
  readonly filename = input<string>();

  protected readonly tab = signal('preview');
  protected readonly open = signal(false);
  protected readonly notch = notch;
  protected readonly codeIcon = ruCode;
}
