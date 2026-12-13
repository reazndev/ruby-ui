import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyDiffLayout, RubyDiffView } from '@reazndev/ruby-ui/data';
import { SC_KIT } from '../../kit/kit';

const PATCH = `
  @@ -1,7 +1,8 @@
   import { RubyMotion } from './motion';
  -export function clamp(n, min, max) {
  -  return n;
  +export function clamp(n: number, min: number, max: number): number {
  +  // keep n inside [min, max]
  +  return Math.min(Math.max(n, min), max);
   }

   export const ease = 'cubic-bezier(.23, 1, .32, 1)';
`;

@Component({
  selector: 'sc-data-diff-page',
  imports: [SC_KIT, RubyDiffView, RubySegmented, RubySwitch, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Diff view" lede="What changed, line by line.">
      <sc-section title="Unified">
        <ruby-diff class="demo" filename="clamp.ts" [diff]="patch" />
      </sc-section>
      <sc-section title="Split">
        <ruby-diff class="demo" filename="clamp.ts" view="split" [diff]="patch" />
      </sc-section>
      <sc-section title="Try it">
        <div class="controls">
          <ruby-segmented [value]="view()" (valueChange)="view.set($event ?? 'unified')" aria-label="View">
            <button rubyToggle="unified">Unified</button>
            <button rubyToggle="split">Split</button>
          </ruby-segmented>
          <ruby-switch [checked]="named()" (checkedChange)="named.set($event)">File name</ruby-switch>
        </div>
        <ruby-diff class="demo" [filename]="named() ? 'clamp.ts' : undefined" [view]="view()" [diff]="patch" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; width: 100%; }
  `,
})
export class DataDiffPage {
  protected readonly patch = PATCH;
  protected readonly view = signal<RubyDiffLayout>('split');
  protected readonly named = signal(true);
}
