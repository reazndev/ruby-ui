import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, input, model, signal } from '@angular/core';
import { RuButton } from '../actions/button';
import { RuToggle } from '../choice/toggle';
import { RuToggleGroup } from '../choice/toggle-group';
import { RuChip } from '../display/chip';
import { RuContentSwap } from '../effects/content-swap';
import { RuStagger } from '../effects/in-view';
import { RuLayout } from '../effects/layout';
import { RuSpotlight, RuTilt } from '../effects/pointer';
import { ruArrowUpRight } from '../icons/icons';
import { RuExpandGallery, RuGalleryItem } from '../signature/expand-gallery/expand-gallery';
import { RuMorphDialog } from '../showpiece/morph/morph-dialog';

export interface RuProject {
  readonly title: string;
  /** One short line under the title: role and year. */
  readonly meta: string;
  /** Cover image, shown at 7:5. */
  readonly cover: string;
  readonly tags: readonly string[];
  /** A sentence or two shown once the project is open. */
  readonly text?: string;
  readonly href?: string;
}

/**
 * - `covers`: a grid of 7:5 cover cards that tilt toward the pointer under a soft spotlight.
 * - `index`: a list of rows (thumbnail, title, meta), the classic portfolio index.
 * - `gallery`: an expand gallery of the covers; the picked one's card sits below it.
 * In every look a project opens into a morphing dialog that grows out of its card.
 */
export type RuProjectGridLook = 'covers' | 'index' | 'gallery';

/**
 * A portfolio's work section: filter chips built from the projects' tags, then the projects.
 * Picking chips keeps projects with any picked tag (none picked shows all); the cards glide to
 * their new places.
 *
 *   <ru-project-grid [projects]="work" look="covers" />
 */
@Component({
  selector: 'ru-project-grid',
  imports: [
    NgTemplateOutlet,
    RuButton,
    RuChip,
    RuContentSwap,
    RuExpandGallery,
    RuLayout,
    RuMorphDialog,
    RuSpotlight,
    RuStagger,
    RuTilt,
    RuToggle,
    RuToggleGroup,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-project-grid', '[attr.data-look]': 'look()' },
  template: `
    @if (filters() && tags().length > 1) {
      <ru-toggle-group class="ru-pg-filter" look="caps" [(value)]="picked" aria-label="Filter projects">
        @for (tag of tags(); track tag) {
          <button [ruToggle]="tag">{{ tag }}</button>
        }
      </ru-toggle-group>
    }

    @if (look() === 'gallery') {
      <ru-expand-gallery class="ru-pg-gallery" [items]="galleryItems()" [(active)]="active" />
      @if (current(); as p) {
        <ru-content-swap class="ru-pg-current" [key]="p.title" axis="y" [direction]="1">
          <ru-morph-dialog variant="split" ruSpotlight [src]="p.cover" [title]="p.title" [meta]="p.meta">
            <ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ $implicit: p }" />
          </ru-morph-dialog>
        </ru-content-swap>
      }
    } @else {
      <ul class="ru-pg-list" ruStagger="rise" [ruStaggerStep]="60">
        @for (p of shown(); track p.title) {
          <li ruLayout="glide">
            <ru-morph-dialog
              [variant]="look() === 'index' ? 'split' : 'stack'"
              [ruTilt]="look() === 'covers' ? 3 : 0"
              ruSpotlight
              [src]="p.cover"
              [title]="p.title"
              [meta]="p.meta"
            >
              <ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ $implicit: p }" />
            </ru-morph-dialog>
          </li>
        }
      </ul>
    }

    <ng-template #body let-p>
      <div class="ru-pg-body">
        @if (p.text) {
          <p>{{ p.text }}</p>
        }
        <div class="ru-pg-tags">
          @for (tag of p.tags; track tag) {
            <ru-chip variant="sunken">{{ tag }}</ru-chip>
          }
        </div>
        @if (p.href) {
          <a ruButton variant="primary" [href]="p.href" [iconEnd]="arrow">{{ linkLabel() }}</a>
        }
      </div>
    </ng-template>
  `,
  styleUrl: './project-grid.scss',
})
export class RuProjectGrid {
  readonly projects = input.required<readonly RuProject[]>();
  readonly look = input<RuProjectGridLook>('covers');
  /** Shows the tag filter chips. */
  readonly filters = input(true, { transform: booleanAttribute });
  readonly linkLabel = input('Open project');
  /** Picked filter tags; empty shows every project. */
  readonly picked = model<string[]>([]);

  protected readonly arrow = ruArrowUpRight;
  protected readonly active = signal(0);
  protected readonly tags = computed(() => [...new Set(this.projects().flatMap((p) => p.tags))]);
  protected readonly shown = computed(() => {
    const picked = this.picked();
    return picked.length ? this.projects().filter((p) => p.tags.some((t) => picked.includes(t))) : this.projects();
  });
  protected readonly galleryItems = computed<RuGalleryItem[]>(() =>
    this.shown().map((p) => ({ src: p.cover, alt: p.title, label: p.title })),
  );
  protected readonly current = computed(() => this.shown()[Math.min(this.active(), this.shown().length - 1)]);
}
