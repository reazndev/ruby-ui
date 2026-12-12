import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import {
  RubyAnimateHeight,
  RubyButton,
  RubyCodeBlock,
  RubyCopyButton,
  RubyLayer,
  RubySegmentedImports,
  RubyShape,
  rubyChevronDown,
} from '@reazndev/ruby-ui';

interface ExampleFiles {
  html: string;
  ts: string;
}

export interface DocSource extends ExampleFiles {
  snippet?: string;
  full?: ExampleFiles;
}

const VISIBLE_LINES = 9;

@Component({
  selector: 'sc-doc-example',
  imports: [RubyAnimateHeight, RubyButton, RubyCodeBlock, RubyCopyButton, RubyLayer, RubySegmentedImports, RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="frame" rubyShape rubyLayer="0">
      <div class="preview"><ng-content /></div>
      @if (source()) {
        <div class="source" [class.brief]="!expanded()" rubyShape rubyLayer="-1">
          <div class="tools">
            <ruby-segmented [value]="lang()" (valueChange)="select($event)" aria-label="Example code">
              <button rubyToggle="html"><img src="logos/html5.svg" alt="" width="16" height="16" />Template</button>
              <button rubyToggle="ts"><img src="logos/typescript.svg" alt="" width="14" height="14" />TypeScript</button>
            </ruby-segmented>
            <button rubyCopyButton size="sm" [value]="code()" aria-label="Copy code"></button>
          </div>
          <div rubyAnimateHeight>
            <ruby-code-block [code]="shown()" [lang]="lang()" [copyable]="false" />
          </div>
          @if (canExpand()) {
            <div class="more" [class.folded]="folded()">
              <button rubyButton size="sm" [iconEnd]="chevron" [attr.aria-expanded]="expanded()"
                (click)="expanded.set(!expanded())">{{ expanded() ? 'Show less' : 'Show full code' }}</button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styleUrl: './doc-example.scss',
})
export class ScDocExample {
  readonly source = input<DocSource>();
  protected readonly lang = signal<'html' | 'ts'>('html');
  protected readonly expanded = signal(false);
  private readonly brief = computed(() => {
    const example = this.source();
    return this.lang() === 'ts' ? example?.snippet ?? example?.ts ?? '' : example?.html ?? '';
  });
  private readonly complete = computed(() => {
    const example = this.source();
    return (example?.full ?? example)?.[this.lang()] ?? '';
  });
  protected readonly code = computed(() => this.expanded() ? this.complete() : this.brief());
  private readonly lines = computed(() => this.brief().split('\n'));
  private readonly long = computed(() => this.lines().length > VISIBLE_LINES + 3);
  protected readonly canExpand = computed(() => this.expanded() || this.long() || this.brief() !== this.complete());
  protected readonly folded = computed(() => this.long() && !this.expanded());
  protected readonly shown = computed(() => this.folded() ? this.lines().slice(0, VISIBLE_LINES).join('\n') : this.code());
  protected readonly chevron = rubyChevronDown;

  protected select(lang: 'html' | 'ts' | null): void {
    if (!lang || this.lang() === lang) return;
    this.lang.set(lang);
  }
}
