import { NgTemplateOutlet } from '@angular/common';
import {
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  viewChild,
} from '@angular/core';
import { RuButton } from '../actions/button';
import { RuToggle } from '../choice/toggle';
import { RuToggleGroup } from '../choice/toggle-group';
import { RuBadge } from '../display/badge';
import { RuContentSwap } from '../effects/content-swap';
import { RuStagger } from '../effects/in-view';
import { RuLayout } from '../effects/layout';
import { RuSpotlight, RuTilt } from '../effects/pointer';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { ruArrowUpRight } from '../icons/icons';
import { RuCluster, RuGrid, RuStack } from '../layout/stack';
import { RuExpandGallery, RuGalleryItem } from '../signature/expand-gallery/expand-gallery';
import { RuMorphDialog } from '../showpiece/morph/morph-dialog';
import { RU_BLOCK_OPTIONS, RuBlock, RuBlockOptions } from './block';

export interface RuProject {
  readonly title: string;
  /** One short line under the title: role and year. */
  readonly meta: string;
  readonly cover: string;
  readonly tags: readonly string[];
  /** A sentence or two shown once the project is open. */
  readonly text?: string;
  readonly href?: string;
}

/**
 * - `gallery`: an expand gallery of the covers; the picked project's card sits below it.
 * - `covers`: a grid of cover cards that tilt toward the pointer under a soft spotlight.
 * - `index`: a grid of rows (thumbnail beside title and meta), the classic portfolio index.
 * In every look a project opens into a morphing dialog that grows out of its card.
 */
export type RuProjectGridLook = 'gallery' | 'covers' | 'index';

/** Smallest card width per look; the grid fits as many columns as the width allows. */
const CARD_WIDTH: Record<Exclude<RuProjectGridLook, 'gallery'>, string> = { covers: '260px', index: '300px' };

/**
 * A portfolio's work section, arranged from library pieces: tag filters (toggle group), the
 * projects (expand gallery or a grid of morphing-dialog cards) and, once open, the project's text,
 * tags (badges) and link. Picking tags keeps projects with any picked tag (none picked shows
 * all); the cards glide to their new places. Takes the shared block heading.
 *
 *   <ru-project-grid heading="Selected work" [projects]="work" look="covers" />
 */
@Component({
  selector: 'ru-project-grid',
  imports: [
    NgTemplateOutlet,
    RuBadge,
    RuBlock,
    RuButton,
    RuCluster,
    RuContentSwap,
    RuExpandGallery,
    RuGrid,
    RuLayout,
    RuMorphDialog,
    RuSpotlight,
    RuStack,
    RuStagger,
    RuTilt,
    RuToggle,
    RuToggleGroup,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RU_BLOCK_OPTIONS],
  host: { class: 'ru-project-grid' },
  template: `
    <ru-block [options]="options">
      <ng-container ngProjectAs="[ruBlockHead]"><ng-content select="[ruBlockHead]" /></ng-container>
      <ru-stack class="ru-pg" gap="5">
        @if (filters() && tags().length > 1) {
          <ru-toggle-group class="ru-pg-filter" [(value)]="picked" aria-label="Filter projects">
            @for (tag of tags(); track tag) {
              <button [ruToggle]="tag">{{ tag }}</button>
            }
          </ru-toggle-group>
        }

        @if (look() === 'gallery') {
          <ru-expand-gallery [items]="galleryItems()" [(active)]="active" />
          @if (current(); as p) {
            <ru-content-swap class="ru-pg-current" [key]="p.title" [direction]="direction()">
              <ru-morph-dialog variant="split" ruSpotlight [src]="p.cover" [title]="p.title" [meta]="p.meta">
                <ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ $implicit: p }" />
              </ru-morph-dialog>
            </ru-content-swap>
          }
        } @else {
          <ru-grid #grid class="ru-pg-grid" role="list" [min]="width()" ruStagger [ruStaggerStep]="60">
            @for (p of shown(); track p.title) {
              <ru-morph-dialog
                role="listitem"
                ruLayout
                animate.enter="ru-pg-in"
                (animate.leave)="leave($event)"
                [variant]="look() === 'index' ? 'split' : 'stack'"
                [ruTilt]="look() === 'covers' ? 3 : 0"
                ruSpotlight
                [src]="p.cover"
                [title]="p.title"
                [meta]="p.meta"
              >
                <ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ $implicit: p }" />
              </ru-morph-dialog>
            }
          </ru-grid>
        }
      </ru-stack>
    </ru-block>

    <ng-template #body let-p>
      <ru-stack gap="4" align="start">
        @if (p.text) {
          <p>{{ p.text }}</p>
        }
        <ru-cluster gap="2">
          @for (tag of p.tags; track tag) {
            <ru-badge>{{ tag }}</ru-badge>
          }
        </ru-cluster>
        @if (p.href) {
          <a ruButton variant="primary" [href]="p.href" [iconEnd]="arrow">{{ linkLabel() }}</a>
        }
      </ru-stack>
    </ng-template>
  `,
  // The cards fill their grid cell, and the filter lines up with the heading. The grid is the
  // containing block for cards that fade out after a filter change.
  styles: `
    .ru-project-grid { display: block; }
    .ru-pg-filter { align-self: var(--block-align); max-width: 100%; overflow-x: auto; }
    .ru-pg-grid { position: relative; }
    .ru-project-grid ru-grid > .ru-morph-dialog { width: 100%; }
    .ru-pg-current { display: block; align-self: var(--block-align); }
    .ru-pg-in { animation: ru-pg-in var(--t-enter) var(--ease-spring); }
    @keyframes ru-pg-in { from { opacity: 0; scale: 0.96; } }
  `,
})
export class RuProjectGrid {
  readonly projects = input.required<readonly RuProject[]>();
  readonly look = input<RuProjectGridLook>('gallery');
  /** Smallest card width in the `covers` and `index` grids; columns fill the row. */
  readonly cardWidth = input<string>();
  /** Shows the tag filter chips. */
  readonly filters = input(true, { transform: booleanAttribute });
  readonly linkLabel = input('Open project');
  /** Picked filter tags; empty shows every project. */
  readonly picked = model<string[]>([]);

  protected readonly options = inject(RuBlockOptions);
  protected readonly arrow = ruArrowUpRight;
  protected readonly width = computed(() => {
    const look = this.look();
    return this.cardWidth() ?? (look === 'gallery' ? '' : CARD_WIDTH[look]);
  });
  protected readonly tags = computed(() => [...new Set(this.projects().flatMap((p) => p.tags))]);
  protected readonly shown = computed(() => {
    const picked = this.picked();
    return picked.length ? this.projects().filter((p) => p.tags.some((t) => picked.includes(t))) : this.projects();
  });
  /** The wide strip in the gallery; a new filter starts again at the first project. */
  protected readonly active = linkedSignal({ source: this.shown, computation: () => 0 });
  protected readonly galleryItems = computed<RuGalleryItem[]>(() =>
    this.shown().map((p) => ({ src: p.cover, alt: p.title, label: p.title })),
  );
  protected readonly current = computed(() => this.shown()[this.active()]);
  /** The detail card arrives from the side of the strip that was picked. */
  protected readonly direction = linkedSignal<number, number>({
    source: this.active,
    computation: (active, prev) => (prev ? Math.sign(active - prev.source) : 0),
  });

  private readonly motion = inject(RuMotion);
  private readonly grid = viewChild<ElementRef<HTMLElement>>('grid');
  /** Each card's box at the last render, for taking a filtered-out card out of the flow. */
  private readonly boxes = new WeakMap<Element, { left: number; top: number; width: number; height: number }>();

  constructor() {
    const record = () => {
      for (const card of this.grid()?.nativeElement.children ?? []) {
        if (card instanceof HTMLElement && card.style.position !== 'absolute') {
          this.boxes.set(card, { left: card.offsetLeft, top: card.offsetTop, width: card.offsetWidth, height: card.offsetHeight });
        }
      }
    };
    afterEveryRender({ read: record });
    // A resize reflows the columns without a render, so the boxes are read again then too.
    afterRenderEffect((onCleanup) => {
      const grid = this.grid()?.nativeElement;
      if (!grid) return;
      const resize = new ResizeObserver(record);
      resize.observe(grid);
      onCleanup(() => resize.disconnect());
    });
  }

  /**
   * A filtered-out card leaves the flow at once, so the remaining cards glide to their new places
   * (ruLayout) while it fades out where it was.
   */
  protected leave(event: AnimationCallbackEvent): void {
    const card = event.target as HTMLElement;
    const box = this.boxes.get(card);
    const duration = this.motion.ms(RU_DURATION.hover);
    if (!duration || !box) return event.animationComplete();
    Object.assign(card.style, {
      position: 'absolute',
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
      margin: '0',
      pointerEvents: 'none',
    });
    card.inert = true;
    card.setAttribute('aria-hidden', 'true');
    card
      .animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.96 }], { duration, easing: RU_EASE.out, fill: 'forwards' })
      .finished.then(event.animationComplete, event.animationComplete);
  }
}
