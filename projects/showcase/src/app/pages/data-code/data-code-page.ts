import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCodeBlock, RuSwitch } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

const TS = `
  import { clamp } from './math';

  /** Eases a value toward its target. */
  export function approach(value: number, target: number, rate = 0.2): number {
    const next = value + (target - value) * rate;
    return clamp(next, 0, 1); // never past the end
  }
`;

const HTML = `
  <ru-card notch>
    <button ruButton variant="primary" (click)="save()">Save</button>
    @if (dirty()) {
      <span class="hint">{{ count() }} changes</span>
    }
  </ru-card>
`;

const SCSS = `
  .ru-card {
    --notch-gap: 6px;
    padding: 16px 20px;
    border-radius: var(--r-card);
    transition: transform calc(260ms * var(--speed)) ease-out;
    &:hover { transform: translateY(0.5px); }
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
  imports: [SC_KIT, RuCodeBlock, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Code block" lede="Highlighted, numbered, one tap to copy.">
      <sc-section title="Joined tab">
        <div class="controls">
          <ru-switch [checked]="named()" (checkedChange)="named.set($event)">File name</ru-switch>
          <ru-switch [checked]="numbers()" (checkedChange)="numbers.set($event)">Line numbers</ru-switch>
          <ru-switch [checked]="copyable()" (checkedChange)="copyable.set($event)">Copy button</ru-switch>
        </div>
        <ru-code-block class="demo" [filename]="named() ? 'approach.ts' : undefined" [lineNumbers]="numbers()" [copyable]="copyable()" [code]="ts" />
      </sc-section>
      <sc-section title="No file name, no copy">
        <div class="grid">
          <ru-code-block lang="bash" [lineNumbers]="false" code="npm i @reazndev/ruby-ui" />
          <ru-code-block lang="bash" [lineNumbers]="false" [copyable]="false" code="npx ng build ui" />
        </div>
      </sc-section>
      <sc-section title="Languages">
        <div class="grid">
          <ru-code-block filename="card.html" lang="html" [code]="html" />
          <ru-code-block filename="card.scss" lang="scss" [code]="scss" />
          <ru-code-block filename="package.json" lang="json" [code]="json" />
          <ru-code-block lang="bash" [lineNumbers]="false" [code]="bash" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; width: 100%; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 16px; width: 100%; }
  `,
})
export class DataCodePage {
  protected readonly ts = TS;
  protected readonly html = HTML;
  protected readonly scss = SCSS;
  protected readonly json = JSON_SRC;
  protected readonly bash = BASH;
  protected readonly named = signal(true);
  protected readonly numbers = signal(true);
  protected readonly copyable = signal(true);
}
