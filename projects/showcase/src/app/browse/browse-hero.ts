import { ChangeDetectionStrategy, Component, model, signal } from '@angular/core';
import {
  RuAscii,
  RuCopyButton,
  RuDither,
  RuField,
  RuGradient,
  RuIcon,
  RuIconButton,
  RuInput,
  RuKbd,
  RuLayer,
  RuPixelFx,
  RuSearch,
  RuSearchClear,
  RuSegmented,
  RuShape,
  RuStagger,
  RuTextReveal,
  RuTextScramble,
  RuToggle,
  ruRotateCcw,
  ruSearch,
} from '@ruby/ui';
import { BROWSE_SEARCH_ID } from './search-id';

const BACKDROPS = [
  { value: 'raw', label: 'Raw' },
  { value: 'dither', label: 'Dither' },
  { value: 'ascii', label: 'ASCII' },
  { value: 'halftone', label: 'Halftone' },
] as const;
const HEADLINE_FX = [
  { value: 'blur', label: 'Blur' },
  { value: 'scramble', label: 'Scramble' },
  { value: 'letters', label: 'Letters' },
] as const;
type Backdrop = (typeof BACKDROPS)[number]['value'];
type HeadlineFx = (typeof HEADLINE_FX)[number]['value'];

const BACKDROP_KEY = 'sc-browse-backdrop';
const HEADLINE_KEY = 'sc-browse-headline';
const INSTALL = 'npm i @ruby/ui';

function stored<T extends string>(key: string, options: readonly { value: T }[], fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return options.find((o) => o.value === value)?.value ?? fallback;
  } catch {
    return fallback;
  }
}

function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the choice lasts for this visit.
  }
}

/**
 * The browse page's hero: an animated gradient (raw or under one of the pixel effects), a headline
 * that animates in, the install line and the search field. A corner switcher swaps the backdrop
 * and the headline effect live, so the options can be compared; both choices are remembered.
 * The hero is dark in both themes.
 */
@Component({
  selector: 'sc-browse-hero',
  imports: [
    RuAscii,
    RuCopyButton,
    RuDither,
    RuField,
    RuGradient,
    RuIcon,
    RuIconButton,
    RuInput,
    RuKbd,
    RuLayer,
    RuPixelFx,
    RuSearch,
    RuSearchClear,
    RuSegmented,
    RuShape,
    RuStagger,
    RuTextReveal,
    RuTextScramble,
    RuToggle,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-theme': 'dark' },
  template: `
    <div class="backdrop">
      @switch (backdrop()) {
        @case ('dither') {
          <div class="fx" ruDither [palette]="ditherPalette"><canvas ruGradient></canvas></div>
        }
        @case ('ascii') {
          <div class="fx" ruAscii color="sampled"><canvas ruGradient></canvas></div>
        }
        @case ('halftone') {
          <div class="fx" ruPixelFx="halftone" color="sampled"><canvas ruGradient></canvas></div>
        }
        @default {
          <canvas ruGradient></canvas>
        }
      }
    </div>

    <div class="content">
      <h1 class="headline">
        @for (take of [take()]; track take) {
          @switch (headlineFx()) {
            @case ('scramble') {
              @for (word of words; track $index) {
                <ru-text-scramble [text]="word" />{{ ' ' }}
              }
            }
            @case ('letters') {
              <span class="sr">{{ headline }}</span>
              <span class="letters" aria-hidden="true" ruStagger [ruStaggerStep]="24">
                @for (letter of letters; track $index) {
                  <span [class.gap]="letter === ' '">{{ letter }}</span>
                }
              </span>
            }
            @default {
              <ru-text-reveal [text]="headline" />
            }
          }
        }
      </h1>

      <div class="install" ruShape ruLayer="-1">
        <code>{{ install }}</code>
        <button ruCopyButton [value]="install" aria-label="Copy install command"></button>
      </div>

      <ru-field ruSearch class="search">
        <ru-icon [icon]="searchIcon" />
        <input
          ruInput
          type="search"
          placeholder="Search components"
          aria-label="Search components"
          [id]="searchId"
          [value]="query()"
          (input)="query.set($any($event.target).value)"
        />
        <button ruSearchClear (click)="query.set('')"></button>
        <ru-kbd keys="/" />
      </ru-field>
    </div>

    <div class="switcher" role="group" aria-label="Try the hero">
      <ru-segmented [value]="backdrop()" (valueChange)="setBackdrop($event)" aria-label="Backdrop">
        @for (b of backdrops; track b.value) {
          <button [ruToggle]="b.value">{{ b.label }}</button>
        }
      </ru-segmented>
      <div class="row">
        <ru-segmented [value]="headlineFx()" (valueChange)="setHeadlineFx($event)" aria-label="Headline effect">
          @for (h of headlineEffects; track h.value) {
            <button [ruToggle]="h.value">{{ h.label }}</button>
          }
        </ru-segmented>
        <button ruIconButton round variant="secondary" [icon]="replayIcon" aria-label="Replay headline" (click)="replay()"></button>
      </div>
    </div>
  `,
  styleUrl: './browse-hero.scss',
})
export class BrowseHero {
  /** The search text; the page filters its grid with it. */
  readonly query = model('');

  protected readonly headline = 'Tactile components for Angular';
  protected readonly letters = [...this.headline];
  protected readonly words = this.headline.split(' ');
  protected readonly install = INSTALL;
  protected readonly searchId = BROWSE_SEARCH_ID;
  protected readonly searchIcon = ruSearch;
  protected readonly replayIcon = ruRotateCcw;
  protected readonly backdrops = BACKDROPS;
  protected readonly headlineEffects = HEADLINE_FX;
  /** Dark to light: the ground, two rubies, and a pale blush for the brightest band. */
  protected readonly ditherPalette = ['--page', '--ruby-deep', '--ruby-bright', '--ruby-900'];

  protected readonly backdrop = signal<Backdrop>(stored(BACKDROP_KEY, BACKDROPS, 'raw'));
  protected readonly headlineFx = signal<HeadlineFx>(stored(HEADLINE_KEY, HEADLINE_FX, 'blur'));
  /** Bumped to replay the headline: the effect is created again. */
  protected readonly take = signal(0);

  protected setBackdrop(value: unknown): void {
    const next = BACKDROPS.find((b) => b.value === value)?.value;
    if (!next) return;
    this.backdrop.set(next);
    store(BACKDROP_KEY, next);
  }

  protected setHeadlineFx(value: unknown): void {
    const next = HEADLINE_FX.find((h) => h.value === value)?.value;
    if (!next) return;
    this.headlineFx.set(next);
    store(HEADLINE_KEY, next);
    this.replay();
  }

  protected replay(): void {
    this.take.update((t) => t + 1);
  }
}
