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
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  RuCard,
  RuCardAction,
  RuIcon,
  RuIconData,
  RuLayer,
  RuMotion,
  RuShape,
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
 * One page of the library in the browse grid: a live preview (or a group icon) over its name.
 * The whole card is one link; the preview inside is inert, so it never takes focus or clicks.
 * The preview loads the first time the card comes near the viewport, plays only while the card
 * is on screen, and is taken out of rendering (display: none) when the card is far away, which
 * also pauses every canvas and CSS animation inside it.
 */
@Component({
  selector: 'sc-browse-card',
  imports: [RouterLink, RuShape, RuLayer, RuCard, RuCardAction, RuIcon, NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [PreviewState],
  host: { '[attr.data-size]': 'entry() ? entry()?.size ?? "tall" : "compact"' },
  template: `
    <a ruCard interactive class="tile" notch="bottom-right" [routerLink]="'/' + page().path">
      <div #stage class="stage" ruShape ruLayer="-1" inert>
        <div class="play" [hidden]="!near()">
          @if (preview(); as type) {
            <ng-container [ngComponentOutlet]="type" />
          } @else if (!entry() && mounted()) {
            <ru-icon class="glyph" [icon]="glyph()" />
          }
        </div>
      </div>
      <span class="name">{{ page().title }}</span>
      @if (page().group !== 'Showpieces' && page().group !== 'Experimental') {
        <span class="group">{{ page().group }}</span>
      }
      <span ruCardAction class="go" aria-hidden="true"><ru-icon [icon]="arrow" /></span>
    </a>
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
  protected readonly mounted = signal(false);
  protected readonly preview = signal<Type<unknown> | null>(null);

  private readonly state = inject(PreviewState);
  private readonly motion = inject(RuMotion);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  /** In the viewport itself: the preview plays. */
  private readonly visible = signal(false);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    effect(() => this.state.playing.set(this.visible() && !this.motion.instant()));
    afterNextRender(() => {
      this.state.stage.set(this.stage().nativeElement);
      const stops = [
        watchInView(host, '100% 0px', (near) => {
          this.near.set(near);
          if (near) this.mount();
        }),
        watchInView(host, '0px', (visible) => this.visible.set(visible)),
      ];
      destroyRef.onDestroy(() => stops.forEach((stop) => stop()));
    });
  }

  private mount(): void {
    if (this.mounted()) return;
    this.mounted.set(true);
    void this.entry()
      ?.load()
      .then((type) => this.preview.set(type));
  }
}
