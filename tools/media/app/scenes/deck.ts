import { Component, computed, signal } from '@angular/core';
import { RubyAreaChart } from '@reazndev/ruby-ui/charts';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import { RubySurface } from '@reazndev/ruby-ui/layout';
import { RubyAfter, RubyBefore, RubyCompare } from '@reazndev/ruby-ui/media';
import { RubyRangeCalendar } from '@reazndev/ruby-ui/pickers';
import { RubySegmentedImports } from '@reazndev/ruby-ui/segmented-control';
import { ChatPreview } from '@showcase/browse/previews/ai-previews';
import { TablePreview } from '@showcase/browse/previews/structure-data-previews';

import { Ambient } from '../film/ambient';
import { Director, FRAME } from '../film/director';
import { Stage } from '../film/stage';

const CARDS = 5;
/** Seconds each card stays in front, the move to it included. */
const TURN = 2.2;
const MOVE = 1.1;

const ease = (p: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, p)))) / 2;

const SIZE = { width: 440, height: 248 };

const place = (scale: number, down: number, opacity: number, depth: number, slot = 0) => ({
  transform: `translate(${(FRAME.width - SIZE.width * scale) / 2}px, ${down}px) scale(${scale})`,
  opacity: Math.min(1, Math.max(0, opacity)),
  filter: slot > 0 ? `brightness(${1 - 0.14 * slot})` : '',
  // Only the front card shows what is on it, so no cut-off text peeks out behind.
  content: Math.max(0, 1 - slot * 1.2),
  depth,
});
/** Behind the front card: smaller, higher and darker, and out of sight from the third on. */
const waiting = (slot: number) =>
  place(1.08 - 0.09 * slot, 68 - 24 * slot, 3 - slot, 100 - Math.round(slot * 10), slot);
const leaving = (p: number) => place(1.08 + 0.06 * p, 68 + 130 * p, 1 - 1.5 * p, 200);

/** A stack of cards that turns one card at a time and loops. */
@Component({
  selector: 'media-deck',
  imports: [
    Ambient,
    RubyAfter,
    RubyAreaChart,
    RubyBefore,
    RubyCompare,
    RubyRangeCalendar,
    RubySegmentedImports,
    RubySlidingNumber,
    RubySurface,
    Stage,
  ],
  template: `
    <media-stage [director]="director">
      @for (place of places(); track $index; let i = $index) {
        <div
          class="card"
          rubySurface="1"
          [style.transform]="place.transform"
          [style.z-index]="place.depth"
          [style.opacity]="place.opacity"
          [style.filter]="place.filter"
          [style.--content]="place.content"
          [style.visibility]="place.opacity > 0 ? 'visible' : 'hidden'"
        >
          @switch (i) {
            @case (0) {
              <header>
                <div>
                  <span class="label">Requests</span>
                  <ruby-sliding-number
                    class="total"
                    [value]="total()"
                  />
                </div>
                <ruby-segmented
                  [value]="range()"
                  aria-label="Range"
                >
                  <button rubyToggle="week">Week</button>
                  <button rubyToggle="month">Month</button>
                </ruby-segmented>
              </header>
              <ruby-area-chart
                [labels]="days"
                [series]="requests()"
                aria-label="Requests per day"
              />
            }
            @case (1) {
              <ruby-compare
                label="Colour grade"
                ratio="auto"
                [value]="split()"
              >
                <img
                  rubyBefore
                  src="media/lake-before.jpg"
                  alt=""
                />
                <img
                  rubyAfter
                  src="media/lake-after.jpg"
                  alt=""
                />
              </ruby-compare>
            }
            @case (2) {
              <media-ambient
                class="table"
                [preview]="table"
              />
            }
            @case (3) {
              <ruby-range-calendar
                bare
                [months]="2"
                [startDate]="from()"
                [endDate]="to()"
              />
            }
            @case (4) {
              <media-ambient [preview]="chat" />
            }
          }
        </div>
      }
    </media-stage>
  `,
  styles: `
    .card {
      position: absolute;
      top: 0;
      left: 0;
      display: grid;
      box-sizing: border-box;
      width: 440px;
      height: 248px;
      border-radius: var(--r-card);
      padding: 18px;
      transform-origin: 0 0;
    }
    .card > :not(.ruby-shape) {
      opacity: var(--content);
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .label {
      display: block;
      margin-bottom: 4px;
      color: var(--fg-2);
      font-size: 13px;
    }
    .total {
      font-size: 30px;
      font-weight: 650;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }
    ruby-area-chart {
      --ruby-area-chart-height: 142px;
    }
    ruby-compare {
      margin: -8px;
      min-height: 0;
    }
    ruby-range-calendar {
      place-self: center;
      width: 540px;
      zoom: 0.75;
    }
    media-ambient {
      min-height: 0;
    }
    .table {
      place-self: center;
      height: auto;
      zoom: 1.12;
    }
  `,
})
export class Deck {
  protected readonly table = TablePreview;
  protected readonly chat = ChatPreview;
  protected readonly days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  protected readonly range = signal('week');
  protected readonly total = computed(() => (this.range() === 'week' ? 4780 : 19240));
  protected readonly requests = computed(() => [
    {
      name: 'Requests',
      values:
        this.range() === 'week'
          ? [420, 580, 510, 740, 690, 880, 960]
          : [610, 520, 780, 640, 890, 760, 940],
    },
  ]);
  protected readonly split = signal(28);
  protected readonly from = signal<Date | undefined>(new Date(2026, 11, 8));
  protected readonly to = signal<Date | undefined>(new Date(2026, 11, 11));

  protected readonly director = new Director({
    duration: CARDS * TURN,
    start: { x: FRAME.width / 2, y: FRAME.height / 2, scale: 1 },
    cues: [
      [0.5, () => this.range.set('month')],
      [TURN + 0.9, () => this.split.set(68)],
      [3 * TURN + 0.9, () => this.to.set(new Date(2026, 11, 17))],
      // Back to the start while each card is out of sight, so the loop closes.
      [2 * TURN + 0.5, () => this.range.set('week')],
      [3 * TURN + 0.5, () => this.split.set(28)],
      [4 * TURN + 1, () => this.to.set(new Date(2026, 11, 11))],
    ],
  });

  /**
   * Where every card sits: 0 is the front, 1 and up are behind it. The front card drops towards the
   * viewer and fades while the others step forward, so no two cards ever swap their order.
   */
  protected readonly places = computed(() => {
    const t = this.director.time();
    const turn = Math.floor(t / TURN);
    const turned = turn + ease((t - turn * TURN - (TURN - MOVE)) / MOVE);
    return Array.from({ length: CARDS }, (_, i) => {
      const slot = (((i - turned) % CARDS) + CARDS) % CARDS;
      const gone = Math.max(0, slot - (CARDS - 1));
      return gone > 0 ? leaving(1 - gone) : waiting(slot);
    });
  });
}
