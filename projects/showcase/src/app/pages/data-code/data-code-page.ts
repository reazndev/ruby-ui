import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCodeBlock, type RubyCodeLang } from '@reazndev/ruby-ui/data';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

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
  imports: [SC_KIT, RubyCodeBlock, RubySelect, RubySwitch],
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
        [values]="{
          lang: lang(),
          languageIcon: languageIcon(),
          lineNumbers: lineNumbers(),
          copyable: copyable(),
          shownLines: shownLines(),
          filename: filename(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Language
            <ruby-select
              [options]="langOptions"
              [value]="lang()"
              (valueChange)="lang.set($event ?? 'ts')"
              aria-label="Language"
          /></label>
          <label class="ctrl"
            >Lines
            <ruby-select
              [options]="maxLineOptions"
              [value]="maxLines()"
              (valueChange)="maxLines.set($event ?? 0)"
              aria-label="Lines shown"
          /></label>
          <ruby-switch [(checked)]="languageIcon">Language icon</ruby-switch>
          <ruby-switch [(checked)]="lineNumbers">Line numbers</ruby-switch>
          <ruby-switch [(checked)]="copyable">Copy button</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-code-block
            class="demo"
            [lang]="lang()"
            [filename]="filename()"
            [languageIcon]="languageIcon()"
            [lineNumbers]="lineNumbers()"
            [copyable]="copyable()"
            [maxLines]="shownLines()"
            [code]="code()"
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
  protected readonly languageIcon = signal(true);
  protected readonly lang = signal<RubyCodeLang>('ts');
  /** 0 shows every line. */
  protected readonly maxLines = signal(0);
  protected readonly shownLines = computed(() =>
    this.maxLines() > 0 ? this.maxLines() : undefined,
  );
  protected readonly langOptions = pickOptions<RubyCodeLang>([
    'ts',
    'html',
    'scss',
    'json',
    'bash',
    'text',
  ]);
  protected readonly maxLineOptions: Array<RubyPickOption<number>> = [
    { value: 0, label: 'All' },
    ...[2, 4].map((value) => ({ value, label: String(value) })),
  ];
  /** The Playground's code and file name follow the picked language. */
  private readonly samples: Record<RubyCodeLang, { filename: string; code: string }> = {
    ts: { filename: 'approach.ts', code: TS },
    html: { filename: 'card.html', code: HTML },
    scss: { filename: 'card.scss', code: SCSS },
    json: { filename: 'package.json', code: JSON_SRC },
    bash: { filename: 'build.sh', code: BASH },
    text: { filename: 'notes.txt', code: TS },
  };
  protected readonly filename = computed(() => this.samples[this.lang()].filename);
  protected readonly code = computed(() => this.samples[this.lang()].code);
}
