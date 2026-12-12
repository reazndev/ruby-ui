import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Type,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  RuCard,
  RuIcon,
  RuIconData,
  RuSkeleton,
  ruArrowUpRight,
  ruBell,
  ruChartColumn,
  ruCheck,
  ruCloud,
  ruHouse,
  ruLock,
  ruMail,
  ruMessageCircle,
  ruMinus,
  ruMoon,
  ruMusic,
  ruPause,
  ruPlay,
  ruPlus,
  ruStar,
  ruSun,
  ruUser,
  ruX,
  ruZap,
  ruHeart,
} from '@reazndev/ruby-ui';
import { ShowcasePage } from '../pages/registry';
import { watchInView } from './in-view';
import { PreviewEntry, PreviewState } from './preview';

/** A line icon per category, for cards without a live preview. */
const GROUP_GLYPHS: Record<string, RuIconData> = {
  Foundations: ruSun,
  Icons: ruStar,
  Actions: ruZap,
  'Form controls': ruCheck,
  Pickers: ruPlus,
  Overlays: ruMail,
  Navigation: ruHouse,
  'Disclosure and lists': ruMinus,
  'Data display': ruHeart,
  Layout: ruPause,
  Feedback: ruBell,
  'Pixel effects': ruCloud,
  Media: ruPlay,
  AI: ruMessageCircle,
  Effects: ruMoon,
  Patterns: ruUser,
  Showpieces: ruMusic,
  Experimental: ruLock,
  Blocks: ruX,
  Charts: ruChartColumn,
};

/**
 * Only the name opens the full page. The preview controls handle their own clicks and keys.
 * The preview loads the first time the card comes near the viewport, plays only while the card
 * is on screen, and is taken out of rendering (display: none) when the card is far away, which
 * also pauses every canvas and CSS animation inside it.
 */
@Component({
  selector: 'sc-browse-card',
  imports: [RouterLink, RuCard, RuIcon, RuSkeleton, NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [PreviewState],
  template: `
    <ru-card class="tile" layer="0">
      <div
        class="stage"
        (pointerdown)="state.interacted.set(true)"
        (focusin)="state.interacted.set(true)"
        (pointerenter)="state.hovered.set(true)"
        (pointerleave)="state.hovered.set(false)"
      >
        <div class="play" [hidden]="!near()">
          @if (preview(); as type) {
            <ng-container [ngComponentOutlet]="type" />
          } @else if (near()) {
            @if (loading()) {
              <ru-skeleton shape="pill" class="loading" />
            } @else {
              <ru-icon class="glyph" [icon]="glyph()" />
            }
          }
        </div>
      </div>
      <a class="name" [routerLink]="'/' + page().path">
        {{ page().title }} <ru-icon [icon]="arrow" aria-hidden="true" />
      </a>
    </ru-card>
  `,
  styleUrl: './browse-card.scss',
})
export class BrowseCard {
  readonly page = input.required<ShowcasePage>();
  readonly entry = input<PreviewEntry | undefined>(undefined);

  protected readonly arrow = ruArrowUpRight;
  protected readonly glyph = computed(() => GROUP_GLYPHS[this.page().group] ?? ruPlus);
  /** Within a screen of the viewport: mounted and rendered. */
  protected readonly near = signal(false);
  protected readonly loading = signal(false);
  private mounted = false;
  protected readonly preview = signal<Type<unknown> | null>(null);

  protected readonly state = inject(PreviewState);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const stops = [
        watchInView(host, '100% 0px', (near) => {
          this.near.set(near);
          if (near) this.mount();
        }),
        watchInView(host, '0px', (visible) => this.state.visible.set(visible)),
      ];
      destroyRef.onDestroy(() => stops.forEach((stop) => stop()));
    });
  }

  private mount(): void {
    const entry = this.entry();
    if (this.mounted || !entry) return;
    this.mounted = true;
    this.loading.set(true);
    // A missing preview falls back to the category icon. The link still opens the demo.
    void entry.load()
      .then((type) => this.preview.set(type))
      .catch(() => this.preview.set(null))
      .finally(() => this.loading.set(false));
  }
}
