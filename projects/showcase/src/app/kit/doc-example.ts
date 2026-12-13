import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject, input, signal } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton, RubyCopyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmentedImports } from '@reazndev/ruby-ui/choice';
import { RubyCodeBlock } from '@reazndev/ruby-ui/data';
import { RubyAnimateHeight } from '@reazndev/ruby-ui/effects';
import { rubyChevronDown } from '@reazndev/ruby-ui/icons';
import { RubyTooltipTrigger } from '@reazndev/ruby-ui/overlays';
import { STAGE_SURFACES, ScStageSurface } from './stage-surface';

const REPEAT_RADIUS = 6;

interface ExampleFiles {
  html: string;
  ts: string;
}

export interface DocSource extends ExampleFiles {
  snippet?: string;
  full?: ExampleFiles;
  /** The playground template, with its bindings to the playground values left in. */
  playground?: string;
}

@Component({
  selector: 'sc-doc-example',
  imports: [RubyAnimateHeight, RubyButton, RubyCodeBlock, RubyCopyButton, RubyLayer, RubySegmentedImports, RubyShape, RubyTooltipTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="frame" rubyShape rubyLayer="0">
      <div class="preview" rubyShape [attr.data-layer]="layer()" [attr.data-dots]="layer() === null ? '' : null">
        <ng-content />
        <ruby-segmented class="surfaces" [class.pinned]="layer() !== null" [value]="surface.value()"
          (valueChange)="surface.set($event)" aria-label="Stage background">
          @for (s of surfaces; track s.value) {
            <button [rubyToggle]="s.value" [attr.aria-label]="s.label" [rubyTooltip]="s.label">
              @if (s.value === 'dots') {
                <span class="swatch" data-dots></span>
              } @else {
                <span class="swatch" rubyShape [rubyLayer]="s.value"></span>
              }
            </button>
          }
        </ruby-segmented>
      </div>
      @if (source()) {
        <div class="source" rubyShape rubyLayer="-1">
          <div class="tools">
            <ruby-segmented [value]="lang()" (valueChange)="select($event)" aria-label="Example code">
              <button rubyToggle="html"><img ngProjectAs="ruby-icon" src="logos/html5.svg" alt="" width="16" height="16" />Template</button>
              <button rubyToggle="ts"><img ngProjectAs="ruby-icon" src="logos/typescript.svg" alt="" width="14" height="14" />TypeScript</button>
            </ruby-segmented>
            <button rubyCopyButton size="sm" [value]="code()" aria-label="Copy code"></button>
          </div>
          <div #codeArea rubyAnimateHeight>
            <ruby-code-block [class.folded]="!expanded()" [code]="code()" [lang]="lang()" [copyable]="false" />
            <div class="more">
              <button rubyButton size="sm" [iconEnd]="chevron" [attr.aria-expanded]="expanded()"
                (click)="toggle($event, codeArea)">{{ expanded() ? 'Show less' : 'Show more' }}</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styleUrl: './doc-example.scss',
})
export class ScDocExample implements OnDestroy {
  readonly source = input<DocSource>();
  protected readonly lang = signal<'html' | 'ts'>('html');
  protected readonly expanded = signal(false);
  protected readonly code = computed(() => {
    const example = this.source();
    return (example?.full ?? example)?.[this.lang()] ?? '';
  });
  protected readonly chevron = rubyChevronDown;
  protected readonly surface = inject(ScStageSurface);
  protected readonly surfaces = STAGE_SURFACES;
  /** The stage's layer; null paints the dotted ground. */
  protected readonly layer = computed(() => {
    const surface = this.surface.value();
    return surface === 'dots' ? null : surface;
  });

  private repeat?: AbortController;

  protected toggle(event: MouseEvent, area: HTMLElement): void {
    this.repeat?.abort();
    this.expanded.update((open) => !open);
    if (!this.expanded() || !event.detail || event.button !== 0) return;
    const mouse = event instanceof PointerEvent ? event.pointerType === 'mouse' : matchMedia('(hover: hover)').matches;
    if (!mouse) return;

    // Firefox rounds click coordinates but reports fractional pixels on pointermove.
    const x = Math.round(event.clientX);
    const y = Math.round(event.clientY);
    const nearby = (e: MouseEvent) =>
      Math.hypot(Math.round(e.clientX) - x, Math.round(e.clientY) - y) <= REPEAT_RADIUS;

    // The button moves down. Keep its old click point usable until the pointer leaves it.
    const repeat = new AbortController();
    this.repeat = repeat;
    const { signal } = repeat;
    const clear = () => repeat.abort();
    area.style.cursor = 'pointer';
    area.title = 'Click again to show less';
    signal.addEventListener('abort', () => {
      area.style.removeProperty('cursor');
      area.removeAttribute('title');
      this.repeat = undefined;
    });

    area.addEventListener('pointermove', (e) => {
      if (!nearby(e)) clear();
    }, { signal });
    area.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !nearby(e)) clear();
    }, { signal });
    area.addEventListener('click', (e) => {
      clear();
      if (e.detail && nearby(e) && !(e.target as Element).closest('button')) this.expanded.set(false);
    }, { signal, capture: true });
    area.addEventListener('pointerleave', clear, { signal });
    area.addEventListener('pointercancel', clear, { signal });
    window.addEventListener('scroll', clear, { signal, capture: true });
    window.addEventListener('keydown', clear, { signal });
    window.addEventListener('resize', clear, { signal });
    window.addEventListener('blur', clear, { signal });
  }

  ngOnDestroy(): void {
    this.repeat?.abort();
  }

  protected select(lang: 'html' | 'ts' | null): void {
    if (!lang || this.lang() === lang) return;
    this.repeat?.abort();
    this.lang.set(lang);
    this.expanded.set(false);
  }
}
