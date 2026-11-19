import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuDiffView } from '@ruby/ui';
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
  imports: [SC_KIT, RuDiffView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Diff view" lede="What changed, line by line.">
      <sc-versions>
        <sc-version name="A" label="Tinted rows">
          <ru-diff class="demo" filename="clamp.ts" [diff]="patch" />
        </sc-version>
        <sc-version name="B" label="Gutter bars">
          <ru-diff class="demo" filename="clamp.ts" look="bar" frame="pill" [diff]="patch" />
        </sc-version>
      </sc-versions>
      <sc-section title="Split">
        <ru-diff class="demo" filename="clamp.ts" view="split" [diff]="patch" />
      </sc-section>
    </sc-page>
  `,
  styles: `.demo { width: 100%; }`,
})
export class DataDiffPage {
  protected readonly patch = PATCH;
}
