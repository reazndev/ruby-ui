import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuDiffLayout, RuDiffView, RuSegmented, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

const PATCH = `
  @@ -1,7 +1,8 @@
   import { RuMotion } from './motion';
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
  imports: [SC_KIT, RuDiffView, RuSegmented, RuSwitch, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Diff view" lede="What changed, line by line.">
      <sc-section title="Unified">
        <ru-diff class="demo" filename="clamp.ts" [diff]="patch" />
      </sc-section>
      <sc-section title="Split">
        <ru-diff class="demo" filename="clamp.ts" view="split" [diff]="patch" />
      </sc-section>
      <sc-section title="Try it">
        <div class="controls">
          <ru-segmented [value]="view()" (valueChange)="view.set($event ?? 'unified')" aria-label="View">
            <button ruToggle="unified">Unified</button>
            <button ruToggle="split">Split</button>
          </ru-segmented>
          <ru-switch [checked]="named()" (checkedChange)="named.set($event)">File name</ru-switch>
        </div>
        <ru-diff class="demo" [filename]="named() ? 'clamp.ts' : undefined" [view]="view()" [diff]="patch" />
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
  protected readonly view = signal<RuDiffLayout>('split');
  protected readonly named = signal(true);
}
