import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  type OnDestroy,
  output,
  signal,
} from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton, RubyCopyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmentedImports } from '@reazndev/ruby-ui/choice';
import { dedent, RubyCodeBlock } from '@reazndev/ruby-ui/data';
import { RubyAnimateHeight } from '@reazndev/ruby-ui/effects';
import { rubyChevronDown, rubyRefreshCcw } from '@reazndev/ruby-ui/icons';
import { RubyMenuImports } from '@reazndev/ruby-ui/overlays';

import { ScStageSurface, STAGE_SURFACES } from './stage-surface';

const REPEAT_RADIUS = 6;
/** Lines a folded example shows. */
const PREVIEW_LINES = 12;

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
  imports: [
    RubyAnimateHeight,
    RubyButton,
    RubyCodeBlock,
    RubyCopyButton,
    RubyLayer,
    RubySegmentedImports,
    RubyShape,
    RubyMenuImports,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="frame"
      rubyShape
      rubyLayer="0"
    >
      <div
        class="preview"
        rubyShape
        [attr.data-layer]="layer()"
        [attr.data-dots]="layer() === null ? '' : null"
      >
        <ng-content />
        <button
          class="reset"
          [class.shown]="changed()"
          [attr.inert]="changed() ? null : ''"
          rubyButton
          variant="ghost"
          size="sm"
          [icon]="resetIcon"
          (click)="resetRequested.emit()"
          >Reset</button
        >
        <button
          class="surfaces"
          [class.pinned]="layer() !== null"
          rubyButton
          variant="ghost"
          size="sm"
          [iconEnd]="chevron"
          [rubyMenuTrigger]="surfaceMenu"
          rubyMenuTriggerPlacement="top-end"
          aria-label="Stage background"
        >
          <ng-container
            [ngTemplateOutlet]="swatch"
            [ngTemplateOutletContext]="{ $implicit: surface.current().value }"
          />
          {{ surface.current().label }}
        </button>
        <ng-template #surfaceMenu>
          <ruby-menu style="--ruby-menu-min-width: 0">
            <div
              rubyMenuItemRadioGroup
              [value]="surface.current().key"
              (valueChange)="surface.set($event)"
            >
              @for (s of surfaces; track s.value) {
                <button
                  rubyMenuItemRadio
                  [value]="s.key"
                >
                  <ng-container
                    [ngTemplateOutlet]="swatch"
                    [ngTemplateOutletContext]="{ $implicit: s.value }"
                  />
                  {{ s.label }}
                </button>
              }
            </div>
          </ruby-menu>
        </ng-template>
        <ng-template
          #swatch
          let-value
        >
          @if (value === 'dots') {
            <span
              class="swatch"
              data-dots
            ></span>
          } @else {
            <span
              class="swatch"
              rubyShape
              [rubyLayer]="value"
            ></span>
          }
        </ng-template>
      </div>
      @if (source()) {
        <div
          class="source"
          rubyShape
          rubyLayer="-1"
        >
          <div class="tools">
            <ruby-segmented
              [value]="lang()"
              (valueChange)="select($event)"
              aria-label="Example code"
            >
              <button rubyToggle="html"
                ><img
                  ngProjectAs="ruby-icon"
                  src="logos/html5.svg"
                  alt=""
                  width="16"
                  height="16"
                />Template</button
              >
              <button rubyToggle="ts"
                ><img
                  ngProjectAs="ruby-icon"
                  src="logos/typescript.svg"
                  alt=""
                  width="14"
                  height="14"
                />TypeScript</button
              >
            </ruby-segmented>
            <button
              rubyCopyButton
              size="sm"
              [value]="code()"
              aria-label="Copy code"
            ></button>
          </div>
          <div
            #codeArea
            rubyAnimateHeight
          >
            <ruby-code-block
              [class.folded]="!expanded()"
              [class.long]="long()"
              [code]="code()"
              [lang]="lang()"
              [maxLines]="expanded() ? undefined : previewLines"
              [copyable]="false"
            />
            <div class="more-slot">
              @if (long()) {
                <div class="more">
                  <button
                    rubyButton
                    size="sm"
                    [iconEnd]="chevron"
                    [attr.aria-expanded]="expanded()"
                    (click)="toggle($event, codeArea)"
                    >{{ expanded() ? 'Show less' : 'Show more' }}</button
                  >
                </div>
              }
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
  /** The demo's state differs from where it started, so the stage offers Reset. */
  readonly changed = input(false);
  readonly resetRequested = output();
  protected readonly lang = signal<'html' | 'ts'>('html');
  protected readonly expanded = signal(false);
  protected readonly code = computed(() => {
    const example = this.source();
    return (example?.full ?? example)?.[this.lang()] ?? '';
  });
  /** Counted after the code block drops blank edges and shared indent. */
  protected readonly long = computed(() => dedent(this.code()).split('\n').length > PREVIEW_LINES);
  protected readonly previewLines = PREVIEW_LINES;
  protected readonly chevron = rubyChevronDown;
  protected readonly resetIcon = rubyRefreshCcw;
  protected readonly surface = inject(ScStageSurface);
  protected readonly surfaces = STAGE_SURFACES;
  /** The stage's layer; null paints the dotted ground. */
  protected readonly layer = computed(() => {
    const surface = this.surface.value();
    return surface === 'dots' ? null : surface;
  });

  private repeat?: AbortController;
  private anchor?: ResizeObserver;

  /** Keep the collapse button under the pointer while the code well shrinks. */
  private anchorButton(button: HTMLElement, area: HTMLElement): void {
    const top = button.getBoundingClientRect().top;
    const observer = new ResizeObserver(() => {
      const delta = button.getBoundingClientRect().top - top;
      if (Math.abs(delta) >= 1) {
        window.scrollBy({ top: delta, behavior: 'instant' });
      }
      if (!area.getAnimations().some((animation) => animation.playState === 'running')) {
        observer.disconnect();
      }
    });
    this.anchor = observer;
    observer.observe(area);
  }

  protected toggle(event: MouseEvent, area: HTMLElement): void {
    this.repeat?.abort();
    this.anchor?.disconnect();
    if (this.expanded() && event.currentTarget instanceof HTMLElement) {
      this.anchorButton(event.currentTarget, area);
    }
    this.expanded.update((open) => !open);
    if (!this.expanded() || event.detail === 0 || event.button !== 0) {
      return;
    }
    const mouse =
      event instanceof PointerEvent
        ? event.pointerType === 'mouse'
        : matchMedia('(hover: hover)').matches;
    if (!mouse) {
      return;
    }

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
    area.style.setProperty('cursor', 'pointer');
    area.setAttribute('title', 'Click again to show less');
    signal.addEventListener('abort', () => {
      area.style.removeProperty('cursor');
      area.removeAttribute('title');
      this.repeat = undefined;
    });

    area.addEventListener(
      'pointermove',
      (e) => {
        if (!nearby(e)) {
          clear();
        }
      },
      { signal },
    );
    area.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || !nearby(e)) {
          clear();
        }
      },
      { signal },
    );
    area.addEventListener(
      'click',
      (e) => {
        clear();
        if (
          e.detail !== 0 &&
          nearby(e) &&
          e.target instanceof Element &&
          !e.target.closest('button')
        ) {
          this.expanded.set(false);
        }
      },
      { signal, capture: true },
    );
    area.addEventListener('pointerleave', clear, { signal });
    area.addEventListener('pointercancel', clear, { signal });
    window.addEventListener('scroll', clear, { signal, capture: true });
    window.addEventListener('keydown', clear, { signal });
    window.addEventListener('resize', clear, { signal });
    window.addEventListener('blur', clear, { signal });
  }

  ngOnDestroy(): void {
    this.anchor?.disconnect();
    this.repeat?.abort();
  }

  protected select(lang: 'html' | 'ts' | null): void {
    if (lang === null || this.lang() === lang) {
      return;
    }
    this.repeat?.abort();
    this.lang.set(lang);
    this.expanded.set(false);
  }
}
