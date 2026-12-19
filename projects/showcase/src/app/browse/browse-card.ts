import { NgComponentOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  type Type,
  ViewEncapsulation,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { RubySkeleton } from '@reazndev/ruby-ui/feedback';
import {
  rubyArrowUpRight,
  rubyBell,
  rubyChartColumn,
  rubyCheck,
  rubyCloud,
  rubyHeart,
  rubyHouse,
  RubyIcon,
  type RubyIconData,
  rubyLock,
  rubyMail,
  rubyMessageCircle,
  rubyMinus,
  rubyMoon,
  rubyMusic,
  rubyPause,
  rubyPlay,
  rubyPlus,
  rubyStar,
  rubySun,
  rubyUser,
  rubyX,
  rubyZap,
} from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { type ShowcasePage } from '@showcase/pages/registry';

import { watchInView } from './in-view';
import { type PreviewEntry, PreviewState } from './preview';

/** A line icon per category, for cards without a live preview. */
const GROUP_GLYPHS: Record<string, RubyIconData> = {
  Foundations: rubySun,
  Icons: rubyStar,
  Actions: rubyZap,
  'Form controls': rubyCheck,
  Pickers: rubyPlus,
  Overlays: rubyMail,
  Navigation: rubyHouse,
  'Disclosure and lists': rubyMinus,
  'Data display': rubyHeart,
  Layout: rubyPause,
  Feedback: rubyBell,
  'Pixel effects': rubyCloud,
  Media: rubyPlay,
  AI: rubyMessageCircle,
  Effects: rubyMoon,
  Patterns: rubyUser,
  Showpieces: rubyMusic,
  Experimental: rubyLock,
  Blocks: rubyX,
  Charts: rubyChartColumn,
};

/**
 * Only the name opens the full page. The preview controls handle their own clicks and keys.
 * The preview loads the first time the card comes near the viewport, plays only while the card
 * is on screen, and is taken out of rendering (display: none) when the card is far away, which
 * also pauses every canvas and CSS animation inside it.
 */
@Component({
  selector: 'sc-browse-card',
  imports: [RouterLink, RubyCard, RubyIcon, RubySkeleton, NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [PreviewState],
  template: `
    <ruby-card
      class="tile"
      layer="0"
    >
      <div
        class="stage"
        (pointerdown)="state.interacted.set(true)"
        (focusin)="state.interacted.set(true)"
        (pointerenter)="state.hovered.set(true)"
        (pointerleave)="state.hovered.set(false)"
      >
        <div
          class="play"
          [hidden]="!near()"
        >
          @if (preview(); as type) {
            <ng-container [ngComponentOutlet]="type" />
          } @else if (near()) {
            @if (loading()) {
              <ruby-skeleton
                shape="pill"
                class="loading"
              />
            } @else {
              <ruby-icon
                class="glyph"
                [icon]="glyph()"
              />
            }
          }
        </div>
      </div>
      <a
        class="name"
        [routerLink]="'/' + page().path"
      >
        {{ page().title }}
        <ruby-icon
          [icon]="arrow"
          aria-hidden="true"
        />
      </a>
    </ruby-card>
  `,
  styleUrl: './browse-card.scss',
})
export class BrowseCard {
  readonly page = input.required<ShowcasePage>();
  readonly entry = input<PreviewEntry | undefined>(undefined);

  protected readonly arrow = rubyArrowUpRight;
  protected readonly glyph = computed(() => GROUP_GLYPHS[this.page().group] ?? rubyPlus);
  /** Within a screen of the viewport: mounted and rendered. */
  protected readonly near = signal(false);
  protected readonly loading = signal(false);
  private mounted = false;
  protected readonly preview = signal<Type<unknown> | null>(null);

  protected readonly state = inject(PreviewState);

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const stops = [
        watchInView(host, '100% 0px', (near) => {
          this.near.set(near);
          if (near) {
            this.mount();
          }
        }),
        watchInView(host, '0px', (visible) => this.state.visible.set(visible)),
      ];
      destroyRef.onDestroy(() => stops.forEach((stop) => stop()));
    });
  }

  private mount(): void {
    const entry = this.entry();
    if (this.mounted || !entry) {
      return;
    }
    this.mounted = true;
    this.loading.set(true);
    // A missing preview falls back to the category icon. The link still opens the demo.
    void entry
      .load()
      .then((type) => this.preview.set(type))
      .catch(() => this.preview.set(null))
      .finally(() => this.loading.set(false));
  }
}
