import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, inject, input, linkedSignal, model } from '@angular/core';
import { RubyButton } from '../actions/button';
import { RubyToggle } from '../choice/toggle';
import { RubyToggleGroup } from '../choice/toggle-group';
import { RubyBadge } from '../display/badge';
import { RubyContentSwap } from '../effects/content-swap';
import { RubyStagger } from '../effects/in-view';
import { RubyLayout } from '../effects/layout';
import { RubySpotlight, RubyTilt } from '../effects/pointer';
import { rubyArrowUpRight } from '../icons/icons';
import { RubyCluster, RubyGrid, RubyStack } from '../layout/stack';
import { RubyExpandGallery, RubyGalleryItem } from '../signature/expand-gallery/expand-gallery';
import { RubyMorphDialog } from '../showpiece/morph/morph-dialog';
import { RUBY_BLOCK_OPTIONS, RubyBlock, RubyBlockOptions } from './block';

export interface RubyProject {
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
export type RubyProjectGridLook = 'gallery' | 'covers' | 'index';

/** Smallest card width per look; the grid fits as many columns as the width allows. */
const CARD_WIDTH: Record<Exclude<RubyProjectGridLook, 'gallery'>, string> = { covers: '260px', index: '300px' };

/**
 * A portfolio's work section, arranged from library pieces: tag filters (toggle group), the
 * projects (expand gallery or a grid of morphing-dialog cards) and, once open, the project's text,
 * tags (badges) and link. Picking tags keeps projects with any picked tag (none picked shows
 * all); the cards glide to their new places. Takes the shared block heading.
 *
 *   <ruby-project-grid heading="Selected work" [projects]="work" look="covers" />
 */
@Component({
  selector: 'ruby-project-grid',
  imports: [
    NgTemplateOutlet,
    RubyBadge,
    RubyBlock,
    RubyButton,
    RubyCluster,
    RubyContentSwap,
    RubyExpandGallery,
    RubyGrid,
    RubyLayout,
    RubyMorphDialog,
    RubySpotlight,
    RubyStack,
    RubyStagger,
    RubyTilt,
    RubyToggle,
    RubyToggleGroup,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RUBY_BLOCK_OPTIONS],
  host: { class: 'ruby-project-grid' },
  template: `
    <ruby-block [options]="options">
      <ng-container ngProjectAs="[rubyBlockHead]"><ng-content select="[rubyBlockHead]" /></ng-container>
      <ruby-stack class="ruby-pg" gap="5">
        @if (filters() && tags().length > 1) {
          <ruby-toggle-group class="ruby-pg-filter" [(value)]="picked" aria-label="Filter projects">
            @for (tag of tags(); track tag) {
              <button [rubyToggle]="tag">{{ tag }}</button>
            }
          </ruby-toggle-group>
        }

        @if (look() === 'gallery') {
          <ruby-expand-gallery [items]="galleryItems()" [(active)]="active" />
          @if (current(); as p) {
            <ruby-content-swap class="ruby-pg-current" [key]="p.title" axis="y" [direction]="1">
              <ruby-morph-dialog variant="split" rubySpotlight [src]="p.cover" [title]="p.title" [meta]="p.meta">
                <ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ $implicit: p }" />
              </ruby-morph-dialog>
            </ruby-content-swap>
          }
        } @else {
          <ruby-grid role="list" [min]="width()" rubyStagger [rubyStaggerStep]="60">
            @for (p of shown(); track p.title) {
              <ruby-morph-dialog
                role="listitem"
                rubyLayout
                [variant]="look() === 'index' ? 'split' : 'stack'"
                [rubyTilt]="look() === 'covers' ? 3 : 0"
                rubySpotlight
                [src]="p.cover"
                [title]="p.title"
                [meta]="p.meta"
              >
                <ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ $implicit: p }" />
              </ruby-morph-dialog>
            }
          </ruby-grid>
        }
      </ruby-stack>
    </ruby-block>

    <ng-template #body let-p>
      <ruby-stack gap="4" align="start">
        @if (p.text) {
          <p>{{ p.text }}</p>
        }
        <ruby-cluster gap="2">
          @for (tag of p.tags; track tag) {
            <ruby-badge>{{ tag }}</ruby-badge>
          }
        </ruby-cluster>
        @if (p.href) {
          <a rubyButton variant="primary" [href]="p.href" [iconEnd]="arrow">{{ linkLabel() }}</a>
        }
      </ruby-stack>
    </ng-template>
  `,
  // Layout only: the cards fill their grid cell, and the filter lines up with the heading.
  styles: `
    .ruby-project-grid { display: block; }
    .ruby-pg-filter { align-self: var(--block-align); max-width: 100%; overflow-x: auto; }
    .ruby-project-grid ruby-grid > .ruby-morph-dialog { width: 100%; }
    .ruby-pg-current { display: block; align-self: var(--block-align); }
  `,
})
export class RubyProjectGrid {
  readonly projects = input.required<readonly RubyProject[]>();
  readonly look = input<RubyProjectGridLook>('gallery');
  /** Smallest card width in the `covers` and `index` grids; columns fill the row. */
  readonly cardWidth = input<string>();
  /** Shows the tag filter chips. */
  readonly filters = input(true, { transform: booleanAttribute });
  readonly linkLabel = input('Open project');
  /** Picked filter tags; empty shows every project. */
  readonly picked = model<string[]>([]);

  protected readonly options = inject(RubyBlockOptions);
  protected readonly arrow = rubyArrowUpRight;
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
  protected readonly galleryItems = computed<RubyGalleryItem[]>(() =>
    this.shown().map((p) => ({ src: p.cover, alt: p.title, label: p.title })),
  );
  protected readonly current = computed(() => this.shown()[this.active()]);
}
