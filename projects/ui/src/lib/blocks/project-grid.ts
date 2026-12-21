import { NgTemplateOutlet } from '@angular/common';
import {
  afterEveryRender,
  afterRenderEffect,
  type AnimationCallbackEvent,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  TemplateRef,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { RUBY_BLOCK_OPTIONS, RubyBlock, RubyBlockOptions } from './block';
import { RubyButton } from '../actions/button';
import { RubyToggle } from '../choice/toggle';
import { RubyToggleGroup } from '../choice/toggle-group';
import { RubyBadge } from '../display/badge';
import { RubyContentSwap } from '../effects/content-swap';
import { RubyStagger } from '../effects/in-view';
import { RubyLayout } from '../effects/layout';
import { RubySpotlight, RubyTilt } from '../effects/pointer';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { isNonZero } from '../foundations/numeric';
import { requireElement } from '../foundations/targets';
import { rubyArrowUpRight } from '../icons/icons';
import { RubyCluster, RubyGrid, RubyStack } from '../layout/stack';
import { injectLabelOr, injectRubyLabels } from '../services/labels';
import { RubyMorphDialog } from '../showpiece/morph/morph-dialog';
import {
  RubyExpandGallery,
  type RubyGalleryItem,
} from '../signature/expand-gallery/expand-gallery';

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

/** Decides whether a project shows for the picked tags; it runs only while a tag is picked. */
export type RubyProjectFilter = (project: RubyProject, picked: readonly string[]) => boolean;

/** The default filter: a project shows when it has any picked tag. */
const anyPickedTag: RubyProjectFilter = (project, picked) =>
  project.tags.some((t) => picked.includes(t));

/** What every project template receives: the project as `let-project`. */
export interface RubyProjectContext {
  readonly $implicit: RubyProject;
}

export type RubyProjectBodyContext = RubyProjectContext;

function guardProjectContext(_dir: unknown, _context: unknown): _context is RubyProjectContext {
  return true;
}

/**
 * Custom content for an open project, under its title and meta, in place of the text, tags and
 * link. The dialog keeps its cover, title, close button and focus handling.
 *
 *   <ng-template rubyProjectBody let-project><app-case-study [project]="project" /></ng-template>
 */
@Directive({ selector: 'ng-template[rubyProjectBody]' })
export class RubyProjectBody {
  static ngTemplateContextGuard = guardProjectContext;
  readonly template = inject<TemplateRef<RubyProjectContext>>(TemplateRef);
}

/**
 * Custom cover for a project card, in place of the `cover` image. It is stamped on the card and
 * again in the open dialog, travels between them, and fills the cover box. It is decorative.
 *
 *   <ng-template rubyProjectCover let-project><video [src]="project.cover" muted autoplay loop></video></ng-template>
 */
@Directive({ selector: 'ng-template[rubyProjectCover]' })
export class RubyProjectCover {
  static ngTemplateContextGuard = guardProjectContext;
  readonly template = inject<TemplateRef<RubyProjectContext>>(TemplateRef);
}

/**
 * Custom title for a project, on the card and as the open dialog's heading. It sits inside the card
 * button and the heading, so it takes text and inline elements, never links or buttons.
 *
 *   <ng-template rubyProjectTitle let-project>{{ project.title }} <em>new</em></ng-template>
 */
@Directive({ selector: 'ng-template[rubyProjectTitle]' })
export class RubyProjectTitle {
  static ngTemplateContextGuard = guardProjectContext;
  readonly template = inject<TemplateRef<RubyProjectContext>>(TemplateRef);
}

/**
 * Custom meta line under a project's title, on the card and in the open dialog, in place of `meta`.
 * Like the title it takes text and inline elements only.
 *
 *   <ng-template rubyProjectMeta let-project><time>{{ project.meta }}</time></ng-template>
 */
@Directive({ selector: 'ng-template[rubyProjectMeta]' })
export class RubyProjectMeta {
  static ngTemplateContextGuard = guardProjectContext;
  readonly template = inject<TemplateRef<RubyProjectContext>>(TemplateRef);
}

/**
 * - `gallery`: an expand gallery of the covers; the picked project's card sits below it.
 * - `covers`: a grid of cover cards that tilt toward the pointer under a soft spotlight.
 * - `index`: a grid of rows (thumbnail beside title and meta), the classic portfolio index.
 * In every look a project opens into a morphing dialog that grows out of its card.
 */
export type RubyProjectGridLook = 'gallery' | 'covers' | 'index';

/** Smallest card width per look; the grid fits as many columns as the width allows. */
const CARD_WIDTH: Record<Exclude<RubyProjectGridLook, 'gallery'>, string> = {
  covers: '260px',
  index: '300px',
};

/**
 * A portfolio's work section, arranged from library pieces: tag filters (toggle group), the
 * projects (expand gallery or a grid of morphing-dialog cards) and, once open, the project's text,
 * tags (badges) and link. Picking tags keeps projects with any picked tag (none picked shows
 * all); `filterWith` changes that rule. The cards glide to their new places. Takes the shared
 * block heading, and `rubyProjectCover`, `rubyProjectTitle`, `rubyProjectMeta` and
 * `rubyProjectBody` templates.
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
      <ng-container ngProjectAs="[rubyBlockHead]"
        ><ng-content select="[rubyBlockHead]"
      /></ng-container>
      <ruby-stack
        class="ruby-pg"
        gap="5"
      >
        @if (filters() && tags().length > 1) {
          <ruby-toggle-group
            class="ruby-pg-filter"
            [(value)]="picked"
            [attr.aria-label]="labels.filterProjects"
          >
            @for (tag of tags(); track tag) {
              <button [rubyToggle]="tag">{{ tag }}</button>
            }
          </ruby-toggle-group>
        }

        @if (look() === 'gallery') {
          <ruby-expand-gallery
            [items]="galleryItems()"
            [(active)]="active"
          />
          @if (current(); as p) {
            <ruby-content-swap
              class="ruby-pg-current"
              [key]="p.title"
              [direction]="direction()"
            >
              <ruby-morph-dialog
                variant="split"
                rubySpotlight
                [src]="p.cover"
                [title]="p.title"
                [meta]="p.meta"
                [coverTemplate]="coverSlot()?.template"
                [titleTemplate]="titleSlot()?.template"
                [metaTemplate]="metaSlot()?.template"
                [templateContext]="{ $implicit: p }"
              >
                <ng-container
                  [ngTemplateOutlet]="bodySlot()?.template ?? body"
                  [ngTemplateOutletContext]="{ $implicit: p }"
                />
              </ruby-morph-dialog>
            </ruby-content-swap>
          }
        } @else {
          <ruby-grid
            #grid
            class="ruby-pg-grid"
            role="list"
            [min]="width()"
            rubyStagger
            [rubyStaggerStep]="60"
          >
            @for (p of shown(); track p.title) {
              <ruby-morph-dialog
                role="listitem"
                rubyLayout
                animate.enter="ruby-pg-in"
                (animate.leave)="leave($event)"
                [variant]="look() === 'index' ? 'split' : 'stack'"
                [rubyTilt]="look() === 'covers' ? 3 : 0"
                rubySpotlight
                [src]="p.cover"
                [title]="p.title"
                [meta]="p.meta"
                [coverTemplate]="coverSlot()?.template"
                [titleTemplate]="titleSlot()?.template"
                [metaTemplate]="metaSlot()?.template"
                [templateContext]="{ $implicit: p }"
              >
                <ng-container
                  [ngTemplateOutlet]="bodySlot()?.template ?? body"
                  [ngTemplateOutletContext]="{ $implicit: p }"
                />
              </ruby-morph-dialog>
            }
          </ruby-grid>
        }
      </ruby-stack>
    </ruby-block>

    <ng-template
      #body
      let-p
    >
      <ruby-stack
        gap="4"
        align="start"
      >
        @if (p.text) {
          <p>{{ p.text }}</p>
        }
        <ruby-cluster gap="2">
          @for (tag of p.tags; track tag) {
            <ruby-badge>{{ tag }}</ruby-badge>
          }
        </ruby-cluster>
        @if (p.href) {
          <a
            rubyButton
            variant="primary"
            [href]="p.href"
            [iconEnd]="arrow"
            >{{ linkLabel() }}</a
          >
        }
      </ruby-stack>
    </ng-template>
  `,
  // The cards fill their grid cell, and the filter lines up with the heading. The grid is the
  // containing block for cards that fade out after a filter change.
  styles: `
    .ruby-project-grid {
      display: block;
    }
    .ruby-pg-filter {
      align-self: var(--block-align);
      max-width: 100%;
      overflow-x: auto;
    }
    .ruby-pg-grid {
      position: relative;
    }
    .ruby-project-grid ruby-grid > .ruby-morph-dialog {
      width: 100%;
    }
    .ruby-pg-current {
      display: block;
      align-self: var(--block-align);
    }
    .ruby-pg-in {
      animation: ruby-pg-in var(--t-enter) var(--ease-spring);
    }
    @keyframes ruby-pg-in {
      from {
        opacity: 0;
        scale: 0.96;
      }
    }
  `,
})
export class RubyProjectGrid {
  protected readonly labels = injectRubyLabels();
  readonly projects = input.required<readonly RubyProject[]>();
  readonly look = input<RubyProjectGridLook>('gallery');
  /** Smallest card width in the `covers` and `index` grids; columns fill the row. */
  readonly cardWidth = input<string>();
  /** Shows the tag filter chips. */
  readonly filters = input(true, { transform: booleanAttribute });
  readonly linkLabelOverride = input<string>(undefined, { alias: 'linkLabel' });
  readonly linkLabel = injectLabelOr(this.linkLabelOverride, 'openProject');
  /** Picked filter tags; empty shows every project. */
  readonly picked = model<string[]>([]);
  /** Which projects show for the picked tags. By default a project needs any one of them. */
  readonly filterWith = input<RubyProjectFilter>(anyPickedTag);
  protected readonly bodySlot = contentChild(RubyProjectBody);
  protected readonly coverSlot = contentChild(RubyProjectCover);
  protected readonly titleSlot = contentChild(RubyProjectTitle);
  protected readonly metaSlot = contentChild(RubyProjectMeta);

  protected readonly options = inject(RubyBlockOptions);
  protected readonly arrow = rubyArrowUpRight;
  protected readonly width = computed(() => {
    const look = this.look();
    return this.cardWidth() ?? (look === 'gallery' ? '' : CARD_WIDTH[look]);
  });
  protected readonly tags = computed(() => [...new Set(this.projects().flatMap((p) => p.tags))]);
  protected readonly shown = computed(() => {
    const picked = this.picked();
    const filter = this.filterWith();
    return picked.length > 0 ? this.projects().filter((p) => filter(p, picked)) : this.projects();
  });
  /** The wide strip in the gallery; a new filter starts again at the first project. */
  protected readonly active = linkedSignal({ source: this.shown, computation: () => 0 });
  protected readonly galleryItems = computed<RubyGalleryItem[]>(() =>
    this.shown().map((p) => ({ src: p.cover, alt: p.title, label: p.title })),
  );
  protected readonly current = computed(() => this.shown()[this.active()]);
  /** The detail card arrives from the side of the strip that was picked. */
  protected readonly direction = linkedSignal<number, number>({
    source: this.active,
    computation: (active, prev) => (prev ? Math.sign(active - prev.source) : 0),
  });

  private readonly motion = inject(RubyMotion);
  private readonly grid = viewChild<unknown, ElementRef<HTMLElement>>('grid', { read: ElementRef });
  /** Each card's box at the last render, for taking a filtered-out card out of the flow. */
  private readonly boxes = new WeakMap<
    Element,
    { left: number; top: number; width: number; height: number }
  >();

  private height = 0;
  private closing?: Animation;

  constructor() {
    const record: RubyMeasure = () => {
      this.height = this.grid()?.nativeElement.offsetHeight ?? 0;
      for (const card of this.grid()?.nativeElement.children ?? []) {
        if (card instanceof HTMLElement && card.style.position !== 'absolute') {
          this.boxes.set(card, {
            left: card.offsetLeft,
            top: card.offsetTop,
            width: card.offsetWidth,
            height: card.offsetHeight,
          });
        }
      }
    };
    let drawn: readonly RubyProject[] | undefined;
    afterEveryRender({
      read: () => {
        if (drawn !== this.shown()) {
          drawn = this.shown();
          this.easeBelow();
        }
        record([]);
      },
    });
    // A resize reflows the columns without a render, so the boxes are read again then too.
    afterRenderEffect((onCleanup) => {
      const grid = this.grid()?.nativeElement;
      if (!grid) {
        return;
      }
      rubySizes.observe(grid, record);
      onCleanup(() => rubySizes.unobserve(grid, record));
    });
  }

  /**
   * What follows the grid slides along when a filter changes its height. The margin moves and not the
   * height, which would stretch the rows and clip the cards' shadows.
   */
  private easeBelow(): void {
    const grid = this.grid()?.nativeElement;
    if (!grid || !isNonZero(this.height) || this.motion.instant()) {
      return;
    }
    const left = this.closing ? parseFloat(getComputedStyle(grid).marginBottom) : 0;
    const from = left + this.height - grid.offsetHeight;
    this.closing?.cancel();
    this.closing = undefined;
    if (Math.abs(from) < 1) {
      return;
    }
    const closing = grid.animate([{ marginBottom: `${from}px` }, { marginBottom: '0px' }], {
      duration: this.motion.ms(RUBY_DURATION.move),
      easing: RUBY_EASE.out,
    });
    closing.onfinish = () => (this.closing = undefined);
    this.closing = closing;
  }

  /**
   * A filtered-out card leaves the flow at once, so the remaining cards glide to their new places
   * (rubyLayout) while it fades out where it was.
   */
  protected leave(event: AnimationCallbackEvent): void {
    const card = requireElement(event.target, HTMLElement);
    const box = this.boxes.get(card);
    const duration = this.motion.ms(RUBY_DURATION.hover);
    if (!isNonZero(duration) || !box) {
      event.animationComplete();
      return;
    }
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
      .animate(
        [
          { opacity: 1, scale: 1 },
          { opacity: 0, scale: 0.96 },
        ],
        { duration, easing: RUBY_EASE.out, fill: 'forwards' },
      )
      .finished.then(event.animationComplete, event.animationComplete);
  }
}
