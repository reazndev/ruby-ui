import { Component, computed, inject, type Type } from '@angular/core';
import { RubyMotion } from '@reazndev/ruby-ui';
import { RubyCopyButton } from '@reazndev/ruby-ui/copy-button';
import { RubyThemeToggle } from '@reazndev/ruby-ui/patterns';
import { BarChartPreview } from '@showcase/browse/previews/chart-previews';
import { CheckboxPreview, SliderPreview } from '@showcase/browse/previews/choice-previews';
import { CalendarPreview } from '@showcase/browse/previews/field-previews';
import { CommandMenuPreview } from '@showcase/browse/previews/pixel-previews';
import { ComposerPreview } from '@showcase/browse/previews/showpiece-previews';

import { ButtonStop, CardStop, MenuStop, SpeedStop, TabsStop } from './take-stops';
import { Ambient } from '../film/ambient';
import { type Camera, Director, FRAME } from '../film/director';
import { HeroPlate } from '../film/hero-plate';
import { Stage } from '../film/stage';

/** A 4 by 4 board of frame-sized cells. The wordmark takes the middle four. */
const cell = (column: number, row: number): Camera => ({
  x: (column + 0.5) * FRAME.width,
  y: (row + 0.5) * FRAME.height,
  scale: 1,
});
const MIDDLE = { x: 2 * FRAME.width, y: 2 * FRAME.height };
/** The board starts to show from here on. */
const WIDE = 25.9;

const AMBIENT: ReadonlyArray<{ area: string; preview: Type<unknown>; wide: number }> = [
  { area: '1 / 1', preview: CalendarPreview, wide: 1.05 },
  { area: '2 / 1', preview: CommandMenuPreview, wide: 1.7 },
  { area: '3 / 1', preview: BarChartPreview, wide: 1.6 },
  { area: '4 / 1', preview: CheckboxPreview, wide: 1.8 },
  { area: '4 / 2', preview: ComposerPreview, wide: 1.6 },
  { area: '4 / 3', preview: SliderPreview, wide: 1.9 },
];

/** One camera move across the board, with a stop at each of the library's opinions. */
@Component({
  selector: 'media-take',
  imports: [
    Ambient,
    ButtonStop,
    CardStop,
    HeroPlate,
    MenuStop,
    RubyCopyButton,
    RubyThemeToggle,
    SpeedStop,
    Stage,
    TabsStop,
  ],
  template: `
    <media-stage [director]="director">
      <div
        class="board"
        [style.--near]="near()"
      >
        <section style="grid-area: 1 / 2">
          <h2>Buttons push in</h2>
          <media-button-stop />
        </section>
        <section style="grid-area: 1 / 3">
          <h2>Tabs join their panel</h2>
          <media-tabs-stop />
        </section>
        <section style="grid-area: 1 / 4">
          <h2>Cards curve around a button</h2>
          <media-card-stop />
        </section>
        <section style="grid-area: 2 / 4">
          <h2>Menus grow from their trigger</h2>
          <media-menu-stop />
        </section>
        <section style="grid-area: 3 / 4">
          <h2>One speed sets all motion</h2>
          <media-speed-stop [playing]="director.time() > 17" />
        </section>
        <section style="grid-area: 4 / 4">
          <h2>Dark and light</h2>
          <button
            data-cue="theme"
            class="theme"
            rubyThemeToggle
          ></button>
        </section>
        @if (director.time() > 20) {
          @for (item of ambient; track item.area) {
            <section
              [style.grid-area]="item.area"
              [style.--wide]="item.wide"
            >
              <media-ambient [preview]="item.preview" />
            </section>
          }
        }
        <div class="hero">
          <media-hero-plate
            [time]="gears()"
            [cell]="12"
          >
            <h1>rubyui</h1>
            <p>Tactile components for Angular</p>
            <button
              rubyCopyButton
              class="install"
              value="npm install @reazndev/ruby-ui"
              >npm install &#64;reazndev/ruby-ui</button
            >
          </media-hero-plate>
        </div>
      </div>
    </media-stage>
  `,
  styles: `
    .board {
      display: grid;
      grid-template: repeat(4, 360px) / repeat(4, 640px);
    }
    section {
      position: relative;
      display: grid;
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      place-items: center;
      box-sizing: border-box;
      border: solid var(--row-line);
      border-width: 0 1px 1px 0;
      padding-top: calc(64px * var(--near));
    }
    /* The cells close in on the wide shot, each as far as its content fits. */
    section > :not(h2) {
      scale: calc(var(--wide, 1.45) + (1 - var(--wide, 1.45)) * var(--near));
    }
    media-tabs-stop {
      --wide: 1.2;
    }
    media-card-stop {
      --wide: 1.1;
    }
    media-button-stop,
    media-menu-stop {
      --wide: 1.9;
    }
    media-menu-stop {
      margin-right: 80px;
    }
    section > media-ambient {
      width: 340px;
      height: 300px;
    }
    h2 {
      position: absolute;
      inset: 52px 0 auto;
      margin: 0;
      opacity: calc(var(--near) * 3 - 2);
      font-size: 30px;
      line-height: 1;
      letter-spacing: -0.03em;
      word-spacing: 0.05em;
      font-weight: 650;
      text-align: center;
    }
    .theme {
      zoom: 2.2;
    }
    .hero {
      grid-area: 2 / 2 / 4 / 4;
      border: solid var(--row-line);
      border-width: 0 1px 1px 0;
    }
    h1 {
      margin: 0;
      font-size: 172px;
      line-height: 1;
      letter-spacing: -0.045em;
      font-weight: 800;
    }
    p {
      margin: 10px 0 44px;
      color: var(--fg-2);
      font-size: 40px;
      letter-spacing: -0.02em;
    }
    .install {
      zoom: 2;
      font-family: var(--font-mono);
    }
  `,
})
export class Take {
  protected readonly ambient = AMBIENT;
  private readonly motion = inject(RubyMotion);

  protected readonly director = new Director({
    duration: 34,
    start: cell(1, 0),
    camera: [
      { at: 3.5, for: 1.5, to: cell(2, 0), lift: 0.1 },
      { at: 8.7, for: 1.5, to: cell(3, 0), lift: 0.1 },
      { at: 12.7, for: 1.4, to: cell(3, 1), lift: 0.1 },
      { at: 17.3, for: 1.4, to: cell(3, 2), lift: 0.1 },
      { at: 23.7, for: 1.4, to: cell(3, 3), lift: 0.1 },
      { at: WIDE, for: 2.6, to: { ...MIDDLE, scale: 0.25 } },
      { at: 30, for: 2, to: { ...MIDDLE, scale: 0.5 } },
    ],
    cursorShown: [0.2, 26.4],
    cursor: [
      { at: 0.2, for: 1, to: '[data-cue="deploy"]', press: 0.3 },
      { at: 4.6, for: 0.9, to: '[data-cue="tab-activity"]', press: 0.14 },
      { at: 6.6, for: 0.6, to: '[data-cue="tab-members"]', press: 0.14 },
      { at: 9.6, for: 0.9, to: '[data-cue="add-credits"]', press: 0.16 },
      { at: 11.1, for: 0.2, to: '[data-cue="add-credits"]', press: 0.16 },
      { at: 13.6, for: 0.8, to: '[aria-label="More deploy options"]', press: 0.14 },
      { at: 14.9, for: 0.4, to: '[data-cue="staging"]' },
      { at: 15.5, for: 0.35, to: '[data-cue="branch"]' },
      { at: 16, for: 0.35, to: '[data-cue="schedule"]', press: 0.14 },
      { at: 18.2, for: 0.9, to: '[data-cue="speed-0"]', press: 0.14 },
      { at: 20, for: 0.5, to: '[data-cue="speed-1"]', press: 0.14 },
      { at: 21.6, for: 0.6, to: '[data-cue="speed-3"]', press: 0.14 },
      { at: 24.6, for: 0.8, to: '[data-cue="theme"]', press: 0.16 },
    ],
  });

  /** 1 while the camera is in a cell, 0 once the whole board shows and the cells close in. */
  protected readonly near = computed(() => {
    const p = Math.min(1, Math.max(0, (this.director.time() - WIDE) / 2.2));
    return (1 + Math.cos(Math.PI * p)) / 2;
  });
  protected readonly gears = computed(() => Math.max(0, this.director.time() - WIDE));

  constructor() {
    // The page's own choice of speed must not outlive a scene change.
    this.motion.setSpeed(3);
  }
}
