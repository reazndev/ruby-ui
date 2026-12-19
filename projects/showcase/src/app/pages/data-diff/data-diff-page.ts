import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { type RubyCodeLang, type RubyDiffLayout, RubyDiffView } from '@reazndev/ruby-ui/data';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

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
  imports: [SC_KIT, RubyDiffView, RubySegmented, RubySelect, RubySwitch, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Diff view"
      lede="What changed, line by line."
    >
      <sc-section title="Unified">
        <ruby-diff
          class="demo"
          filename="clamp.ts"
          [diff]="patch"
        />
      </sc-section>
      <sc-section title="Split">
        <ng-container *rubyLazy>
          <ruby-diff
            class="demo"
            filename="clamp.ts"
            view="split"
            [diff]="patch"
          />
        </ng-container>
      </sc-section>
      <sc-section title="Without a file name">
        <ng-container *rubyLazy>
          <ruby-diff
            class="demo"
            [diff]="patch"
          />
        </ng-container>
      </sc-section>
      <sc-section
        title="Playground"
        [values]="{ view: view(), lang: lang(), languageIcon: languageIcon() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-segmented
            [value]="view()"
            (valueChange)="view.set($event ?? 'unified')"
            aria-label="View"
          >
            <button rubyToggle="unified">Unified</button>
            <button rubyToggle="split">Split</button>
          </ruby-segmented>
          <label class="ctrl"
            >Language
            <ruby-select
              [options]="langOptions"
              [value]="lang()"
              (valueChange)="lang.set($event ?? 'ts')"
              aria-label="Language"
          /></label>
          <ruby-switch [(checked)]="languageIcon">Language icon</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-diff
            class="demo"
            filename="clamp.ts"
            [view]="view()"
            [lang]="lang()"
            [languageIcon]="languageIcon()"
            [diff]="patch"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo {
      width: 100%;
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 20px;
      width: 100%;
    }
  `,
})
export class DataDiffPage {
  protected readonly patch = PATCH;
  protected readonly view = signal<RubyDiffLayout>('unified');
  protected readonly lang = signal<RubyCodeLang>('ts');
  protected readonly languageIcon = signal(true);
  /** The patch is TypeScript, so only these two highlight it sensibly. */
  protected readonly langOptions = pickOptions<RubyCodeLang>(['ts', 'text']);
}
