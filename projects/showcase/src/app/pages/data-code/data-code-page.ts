import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCodeBlock } from '@reazndev/ruby-ui/data';
import { SC_KIT } from '@showcase/kit/kit';

const TS = `
  import { clamp } from './math';

  /** Eases a value toward its target. */
  export function approach(value: number, target: number, rate = 0.2): number {
    const next = value + (target - value) * rate;
    return clamp(next, 0, 1); // never past the end
  }
`;

const HTML = `
  <ruby-card notch>
    <button rubyButton variant="primary" (click)="save()">Save</button>
    @if (dirty()) {
      <span class="hint">{{ count() }} changes</span>
    }
  </ruby-card>
`;

const SCSS = `
  .ruby-card {
    --notch-gap: 6px;
    padding: 16px 20px;
    border-radius: var(--r-card);
  }
`;

const JSON_SRC = `
  {
    "name": "@reazndev/ruby-ui",
    "version": "0.1.0",
    "private": false,
    "peerDependencies": { "@angular/core": "^22.0.0" }
  }
`;

const BASH = `
  # build and serve the showcase
  npm ci --prefer-offline
  npx ng build ui && npm start -- --port 4200
  echo "done in $SECONDS s"
`;

@Component({
  selector: 'sc-data-code-page',
  imports: [SC_KIT, RubyCodeBlock, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Code block"
      lede="Highlighted, numbered, one tap to copy."
    >
      <sc-section title="Joined tab">
        <ruby-code-block
          class="demo"
          filename="approach.ts"
          [code]="ts"
        />
      </sc-section>
      <sc-section title="Without line numbers">
        <ng-container *rubyLazy>
          <ruby-code-block
            class="demo"
            filename="approach.ts"
            [lineNumbers]="false"
            [code]="ts"
          />
        </ng-container>
      </sc-section>
      <sc-section title="Without a copy button">
        <ng-container *rubyLazy>
          <ruby-code-block
            class="demo"
            filename="approach.ts"
            [copyable]="false"
            [code]="ts"
          />
        </ng-container>
      </sc-section>
      <sc-section title="No file name, no copy">
        <ng-container *rubyLazy>
          <div class="grid">
            <ruby-code-block
              lang="bash"
              [lineNumbers]="false"
              code="npm i @reazndev/ruby-ui"
            />
            <ruby-code-block
              lang="bash"
              [lineNumbers]="false"
              [copyable]="false"
              code="npx ng build ui"
            />
          </div>
        </ng-container>
      </sc-section>
      <sc-section title="Languages">
        <ng-container *rubyLazy>
          <div class="grid">
            <ruby-code-block
              filename="card.html"
              lang="html"
              [code]="html"
            />
            <ruby-code-block
              filename="card.scss"
              lang="scss"
              [code]="scss"
            />
            <ruby-code-block
              filename="package.json"
              lang="json"
              [code]="json"
            />
            <ruby-code-block
              lang="bash"
              [lineNumbers]="false"
              [code]="bash"
            />
          </div>
        </ng-container>
      </sc-section>
      <sc-section
        title="Playground"
        [values]="{ lineNumbers: lineNumbers(), copyable: copyable() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="lineNumbers">Line numbers</ruby-switch>
          <ruby-switch [(checked)]="copyable">Copy button</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-code-block
            class="demo"
            filename="approach.ts"
            [lineNumbers]="lineNumbers()"
            [copyable]="copyable()"
            [code]="ts"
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
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
      gap: 16px;
      width: 100%;
    }
  `,
})
export class DataCodePage {
  protected readonly ts = TS;
  protected readonly html = HTML;
  protected readonly scss = SCSS;
  protected readonly json = JSON_SRC;
  protected readonly bash = BASH;
  protected readonly lineNumbers = signal(true);
  protected readonly copyable = signal(true);
}
