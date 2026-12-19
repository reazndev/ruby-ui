import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RUBY_DURATION, RUBY_SPEEDS, RubyLayer, RubyMotion, RubyShape } from '@reazndev/ruby-ui';
import {
  RubyButton,
  RubyIconButton,
  RubyToolbar,
  RubyToolbarItem,
} from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyContentSwap, RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import {
  rubyAlignCenter,
  rubyAlignLeft,
  rubyAlignRight,
  rubyBold,
  rubyChevronLeft,
  rubyChevronRight,
  rubyItalic,
  rubyRotateCcw,
  rubyUnderline,
} from '@reazndev/ruby-ui/icons';
import { RubyCard, RubyScrollFade } from '@reazndev/ruby-ui/layout';
import { RubyPopover, RubyPopoverTrigger } from '@reazndev/ruby-ui/overlays';
import { SC_KIT } from '@showcase/kit/kit';
const STEPS = ['Origin', 'Direction', 'Blur', 'Easing', 'Speed'] as const;
const CURVES = [
  { name: 'ease-out', token: '--ease-out', use: 'Enter' },
  { name: 'ease-io', token: '--ease-io', use: 'Switch' },
] as const;
@Component({
  selector: 'sc-motion-page',
  imports: [
    RubyScrollFade,
    SC_KIT,
    RubyButton,
    RubyCard,
    RubyContentSwap,
    RubyIconButton,
    RubyLayer,
    RubyPopover,
    RubyPopoverTrigger,
    RubySegmented,
    RubyShape,
    RubySlidingNumber,
    RubyToggle,
    RubyToolbar,
    RubyToolbarItem,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Motion"
      lede="One speed controls every animation. Each move stops at its target."
    >
      <sc-section title="Speed">
        <div class="speed-block">
          <ruby-segmented
            class="speed-pick"
            aria-label="Motion speed"
            [value]="'' + motion.speed()"
            (valueChange)="setSpeed($event)"
          >
            @for (s of speeds; track s.name; let i = $index) {
              <button [rubyToggle]="'' + i">{{ s.name }}</button>
            }
          </ruby-segmented>
          <div
            class="table-wrap"
            rubyScrollFade
          >
            <table>
              <thead>
                <tr>
                  <th></th>
                  @for (d of durations; track d[0]) {
                    <th>{{ d[0] }}</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (s of speeds; track s.name; let i = $index) {
                  <tr [class.current]="motion.speed() === i">
                    <td>{{ s.name }}</td>
                    @for (d of durations; track d[0]) {
                      <td>{{ (d[1] * s.factor).toFixed(0) }} ms</td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </sc-section>

      <sc-section title="1 · Origin">
        <ng-container *rubyLazy>
          <div class="rule-demo">
            <div class="row">
              <button
                rubyButton
                [rubyPopoverTrigger]="originPop"
                rubyPopoverTriggerPlacement="bottom-start"
                >From left</button
              >
              <button
                rubyButton
                [rubyPopoverTrigger]="originPop"
                rubyPopoverTriggerPlacement="bottom-end"
                >From right</button
              >
            </div>
            <ng-template #originPop>
              <ruby-popover>
                <div class="pop-body">Grows from its trigger.</div>
              </ruby-popover>
            </ng-template>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="2 · Direction">
        <ng-container *rubyLazy>
          <div class="rule-demo">
            <div class="row">
              <button
                rubyIconButton
                [icon]="prevIcon"
                aria-label="Previous"
                (click)="step(-1)"
              ></button>
              <span class="step-read">
                <ruby-sliding-number
                  [value]="stepIndex() + 1"
                  [direction]="stepDir()"
                />
                <ruby-content-swap
                  class="step-label"
                  [key]="stepIndex()"
                  [direction]="stepDir()"
                >
                  {{ steps[stepIndex()] }}
                </ruby-content-swap>
              </span>
              <button
                rubyIconButton
                [icon]="nextIcon"
                aria-label="Next"
                (click)="step(1)"
              ></button>
            </div>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="3 · Motion blur">
        <ng-container *rubyLazy>
          <div class="rule-demo">
            <ruby-segmented
              [(value)]="range"
              aria-label="Range"
            >
              @for (opt of ranges; track opt) {
                <button [rubyToggle]="opt">{{ opt }}</button>
              }
            </ruby-segmented>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="4 · Easing">
        <ng-container *rubyLazy>
          <div class="rule-demo ease-demo">
            <div class="ease-head">
              <button
                rubyButton
                size="sm"
                [icon]="replayIcon"
                (click)="raced.set(!raced())"
                >Play</button
              >
            </div>
            <div
              class="tracks"
              [class.end]="raced()"
            >
              @for (c of curves; track c.name) {
                <div class="curve-row">
                  <span class="curve-name">{{ c.name }}</span>
                  <div
                    class="curve-track"
                    rubyShape
                    rubyLayer="-1"
                  >
                    <span
                      class="puck"
                      rubyShape
                      rubyLayer="1"
                      rubyPaint="primary"
                      [style.transition-timing-function]="'var(' + c.token + ')'"
                    ></span>
                  </div>
                  <span class="curve-use">{{ c.use }}</span>
                </div>
              }
            </div>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="5 · No dead zones">
        <ng-container *rubyLazy>
          <div class="rule-demo">
            <ruby-toolbar aria-label="Format">
              @for (tool of tools; track tool.label) {
                <button
                  rubyIconButton
                  rubyToolbarItem
                  [icon]="tool.icon"
                  [aria-label]="tool.label"
                ></button>
              }
            </ruby-toolbar>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="6 · Push in, never move">
        <ng-container *rubyLazy>
          <div class="rule-demo">
            <div class="row">
              <button
                rubyButton
                variant="primary"
                >Primary</button
              >
              <button rubyButton>Secondary</button>
              <button
                rubyButton
                variant="danger"
                >Danger</button
              >
              <button
                rubyButton
                disabled
                >Disabled</button
              >
            </div>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="7 · Popups stay on top">
        <ng-container *rubyLazy>
          <div class="rule-demo">
            <div class="stack-cards">
              <div
                class="stack-card"
                rubyCard
              >
                <span class="stack-title">Card A</span>
                <button
                  rubyButton
                  size="sm"
                  [attr.data-ruby-open]="stackOpen() ? '' : null"
                  (click)="stackOpen.set(!stackOpen())"
                >
                  {{ stackOpen() ? 'Close' : 'Open menu' }}
                </button>
                @if (stackOpen()) {
                  <div
                    class="inline-pop"
                    rubyShape
                    rubyLayer="1"
                    >Rises above Card B</div
                  >
                }
              </div>
              <div
                class="stack-card sibling"
                rubyCard
              >
                <span class="stack-title">Card B</span>
                <span class="stack-sub">Later sibling in DOM</span>
              </div>
            </div>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .speed-block {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
      width: 100%;
    }
    .speed-pick {
      max-width: 100%;
    }
    .table-wrap {
      width: 100%;
      overflow-x: auto;
    }
    table {
      border-collapse: collapse;
      font-size: 13px;
      font-variant-numeric: tabular-nums;
    }
    th,
    td {
      padding: 6px 14px;
      text-align: left;
      white-space: nowrap;
    }
    th {
      color: var(--fg-3);
      font-weight: 600;
    }
    tr.current td {
      color: var(--accent-fg);
      font-weight: 600;
    }

    .rule-demo {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
      width: 100%;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }
    .pop-body {
      padding: 10px 14px;
      font-size: 13px;
      color: var(--fg);
      white-space: nowrap;
    }

    .step-read {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 112px;
      justify-content: center;
      font-size: 14px;
      font-weight: 600;
    }
    .step-label {
      color: var(--fg-2);
      font-weight: 500;
    }

    .ease-demo {
      max-width: 440px;
    }
    .ease-head {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .tracks {
      display: grid;
      gap: 10px;
      width: 100%;
    }
    .curve-row {
      display: grid;
      grid-template-columns: 64px 1fr 48px;
      align-items: center;
      gap: 10px;
      font-size: 12px;
    }
    .curve-name {
      color: var(--fg-2);
      font-variant-numeric: tabular-nums;
    }
    .curve-use {
      color: var(--fg-3);
      text-align: right;
    }
    .curve-track {
      position: relative;
      height: 28px;
      padding: 4px;
      box-sizing: border-box;
      border-radius: var(--r);
    }
    .puck {
      display: block;
      width: 28px;
      height: 20px;
      border-radius: var(--r);
      transform: translateX(0);
      transition-property: transform;
      transition-duration: var(--t-morph);
    }
    .tracks.end .puck {
      transform: translateX(calc(100% + 140px));
    }

    .stack-cards {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      flex-wrap: wrap;
    }
    .stack-card {
      position: relative;
      width: 156px;
      --card-pad: 14px 16px;
      --card-gap: 10px;
    }
    .stack-card.sibling {
      margin-left: -24px;
      margin-top: 24px;
    }
    .stack-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--fg);
    }
    .stack-sub {
      font-size: 12px;
      color: var(--fg-3);
    }
    .inline-pop {
      position: absolute;
      left: 72px;
      top: 56px;
      padding: 10px 14px;
      border-radius: var(--r-float);
      font-size: 13px;
      font-weight: 500;
      white-space: nowrap;
    }

    @media (max-width: 480px) {
      .speed-pick {
        width: 100%;
        box-sizing: border-box;
      }
      .speed-pick button {
        flex: 1;
        padding-inline: 4px;
      }
      .tracks.end .puck {
        transform: translateX(96px);
      }
      .stack-card.sibling {
        margin-left: 0;
        margin-top: 0;
      }
      .inline-pop {
        left: 16px;
        top: 82px;
      }
    }
  `,
})
export class MotionPage {
  protected readonly motion = inject(RubyMotion);
  protected readonly speeds = RUBY_SPEEDS;
  protected readonly durations = Object.entries(RUBY_DURATION);
  protected readonly steps = STEPS;
  protected readonly curves = CURVES;
  protected readonly ranges = ['Day', 'Week', 'Month', 'Year'] as const;
  protected readonly tools = [
    { icon: rubyBold, label: 'Bold' },
    { icon: rubyItalic, label: 'Italic' },
    { icon: rubyUnderline, label: 'Underline' },
    { icon: rubyAlignLeft, label: 'Align left' },
    { icon: rubyAlignCenter, label: 'Align center' },
    { icon: rubyAlignRight, label: 'Align right' },
  ];

  protected readonly prevIcon = rubyChevronLeft;
  protected readonly nextIcon = rubyChevronRight;
  protected readonly replayIcon = rubyRotateCcw;

  protected readonly stepIndex = signal(0);
  protected readonly stepDir = signal(1);
  protected readonly range = signal<string | null>('Week');
  protected readonly raced = signal(false);
  protected readonly stackOpen = signal(false);

  protected setSpeed(value: string | null): void {
    if (value != null) {
      this.motion.setSpeed(+value);
    }
  }

  protected step(dir: number): void {
    this.stepDir.set(dir);
    this.stepIndex.update((i) => (i + dir + STEPS.length) % STEPS.length);
  }
}
