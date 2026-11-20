import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, inject, input, linkedSignal, model } from '@angular/core';
import { RuButton } from '../actions/button';
import { RuToggle } from '../choice/toggle';
import { RuToggleGroup } from '../choice/toggle-group';
import { RuBadge } from '../display/badge';
import { RuContentSwap } from '../effects/content-swap';
import { RuStagger } from '../effects/in-view';
import { RuLayout } from '../effects/layout';
import { RuSpotlight, RuTilt } from '../effects/pointer';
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
            <ru-content-swap class="ru-pg-current" [key]="p.title" axis="y" [direction]="1">
              <ru-morph-dialog variant="split" ruSpotlight [src]="p.cover" [title]="p.title" [meta]="p.meta">
                <ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ $implicit: p }" />
              </ru-morph-dialog>
            </ru-content-swap>
          }
        } @else {
          <ru-grid role="list" [min]="width()" ruStagger [ruStaggerStep]="60">
            @for (p of shown(); track p.title) {
              <ru-morph-dialog
                role="listitem"
                ruLayout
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
  // Layout only: the cards fill their grid cell, and the filter lines up with the heading.
  styles: `
    .ru-project-grid { display: block; }
    .ru-pg-filter { align-self: var(--block-align); max-width: 100%; overflow-x: auto; }
    .ru-project-grid ru-grid > .ru-morph-dialog { width: 100%; }
    .ru-pg-current { display: block; align-self: var(--block-align); }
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
}
