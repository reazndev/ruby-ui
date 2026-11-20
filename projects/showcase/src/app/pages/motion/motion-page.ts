import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  RU_DURATION,
  RU_SPEEDS,
  RuButton,
  RuCard,
  RuContentSwap,
  RuHoverZone,
  RuIcon,
  RuIconButton,
  RuInteractive,
  RuLayer,
  RuMotion,
  RuPopover,
  RuPopoverTrigger,
  RuSegmented,
  RuShape,
  RuSlidingNumber,
  RuSwitch,
  RuToggle,
  ruAlignCenter,
  ruAlignLeft,
  ruAlignRight,
  ruBold,
  ruChevronLeft,
  ruChevronRight,
  ruItalic,
  ruRotateCcw,
  ruUnderline,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const STEPS = ['Origin', 'Direction', 'Blur', 'Spring', 'Speed'] as const;
const CURVES = [
  { name: 'ease-out', token: '--ease-out', use: 'Enter' },
  { name: 'ease-io', token: '--ease-io', use: 'Switch' },
  { name: 'spring', token: '--ease-spring', use: 'Settle' },
  { name: 'bounce', token: '--ease-bounce', use: 'Toggle' },
] as const;

@Component({
  selector: 'sc-motion-page',
  imports: [
    SC_KIT,
    RuButton,
    RuCard,
    RuContentSwap,
    RuHoverZone,
    RuIcon,
    RuIconButton,
    RuInteractive,
    RuLayer,
    RuPopover,
    RuPopoverTrigger,
    RuSegmented,
    RuShape,
    RuSlidingNumber,
    RuSwitch,
    RuToggle,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Motion" lede="One global speed, shared springs, and eight rules every component follows.">
      <sc-section title="Speed">
        <div class="speed-block">
          <ru-segmented
            class="speed-pick"
            aria-label="Motion speed"
            [value]="'' + motion.speed()"
            (valueChange)="setSpeed($event)"
          >
            @for (s of speeds; track s.name; let i = $index) {
              <button [ruToggle]="'' + i">{{ s.name }}</button>
            }
          </ru-segmented>
          <div class="table-wrap">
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
        <div class="rule-demo">
          <div class="row">
            <button ruButton [ruPopoverTrigger]="originPop" ruPopoverTriggerPlacement="bottom-start">From left</button>
            <button ruButton [ruPopoverTrigger]="originPop" ruPopoverTriggerPlacement="bottom-end">From right</button>
          </div>
          <ng-template #originPop>
            <ru-popover>
              <div class="pop-body">Grows from its trigger.</div>
            </ru-popover>
          </ng-template>
        </div>
      </sc-section>

      <sc-section title="2 · Direction">
        <div class="rule-demo">
          <div class="row">
            <button ruIconButton [icon]="prevIcon" aria-label="Previous" (click)="step(-1)"></button>
            <span class="step-read">
              <ru-sliding-number [value]="stepIndex() + 1" [direction]="stepDir()" />
              <ru-content-swap class="step-label" [key]="stepIndex()" [direction]="stepDir()">
                {{ steps[stepIndex()] }}
              </ru-content-swap>
            </span>
            <button ruIconButton [icon]="nextIcon" aria-label="Next" (click)="step(1)"></button>
          </div>
        </div>
      </sc-section>

      <sc-section title="3 · Motion blur">
        <div class="rule-demo">
          <ru-segmented [(value)]="range" aria-label="Range">
            @for (opt of ranges; track opt) {
              <button [ruToggle]="opt">{{ opt }}</button>
            }
          </ru-segmented>
        </div>
      </sc-section>

      <sc-section title="4 · Easing">
        <div class="rule-demo ease-demo">
          <div class="ease-head">
            <button ruButton size="sm" [icon]="replayIcon" (click)="raced.set(!raced())">Play</button>
            <ru-switch [(checked)]="toggleOn">Spring</ru-switch>
          </div>
          <div class="tracks" [class.end]="raced()">
            @for (c of curves; track c.name) {
              <div class="curve-row">
                <span class="curve-name">{{ c.name }}</span>
                <div class="curve-track" ruShape ruLayer="-2">
                  <span
                    class="puck"
                    ruShape
                    ruLayer="1"
                    ruPaint="primary"
                    [style.transition-timing-function]="'var(' + c.token + ')'"
                  ></span>
                </div>
                <span class="curve-use">{{ c.use }}</span>
              </div>
            }
          </div>
        </div>
      </sc-section>

      <sc-section title="5 · No dead zones">
        <div class="rule-demo">
          <div class="zone-tray" ruShape ruLayer="-2" ruHoverZone="button">
            @for (tool of tools; track tool.label) {
              <button
                class="zone-btn"
                type="button"
                ruShape
                ruInteractive
                [attr.aria-label]="tool.label"
              >
                <ru-icon [icon]="tool.icon" />
              </button>
            }
          </div>
        </div>
      </sc-section>

      <sc-section title="6 · Hover sinks, press goes down">
        <div class="rule-demo">
          <div class="row">
            <button ruButton variant="primary">Primary</button>
            <button ruButton>Secondary</button>
            <button ruButton variant="danger">Danger</button>
            <button ruButton disabled>Disabled</button>
          </div>
        </div>
      </sc-section>

      <sc-section title="7 · Popups stay on top">
        <div class="rule-demo">
          <div class="stack-cards">
            <div class="stack-card" ruCard>
              <span class="stack-title">Card A</span>
              <button
                ruButton
                size="sm"
                [attr.data-ru-open]="stackOpen() ? '' : null"
                (click)="stackOpen.set(!stackOpen())"
              >
                {{ stackOpen() ? 'Close' : 'Open menu' }}
              </button>
              @if (stackOpen()) {
                <div class="inline-pop" ruShape ruLayer="2">Rises above Card B</div>
              }
            </div>
            <div class="stack-card sibling" ruCard>
              <span class="stack-title">Card B</span>
              <span class="stack-sub">Later sibling in DOM</span>
            </div>
          </div>
        </div>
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
    .speed-pick { max-width: 100%; }
    .table-wrap { width: 100%; overflow-x: auto; }
    table { border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
    th, td { padding: 6px 14px; text-align: left; white-space: nowrap; }
    th { color: var(--fg-3); font-weight: 600; }
    tr.current td { color: var(--accent-fg); font-weight: 600; }

    .rule-demo {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
      width: 100%;
    }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .pop-body { padding: 10px 14px; font-size: 13px; color: var(--fg); white-space: nowrap; }

    .step-read {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 112px;
      justify-content: center;
      font-size: 14px;
      font-weight: 600;
    }
    .step-label { color: var(--fg-2); font-weight: 500; }

    .ease-demo { max-width: 440px; }
    .ease-head { display: flex; align-items: center; gap: 16px; }
    .tracks { display: grid; gap: 10px; width: 100%; }
    .curve-row {
      display: grid;
      grid-template-columns: 64px 1fr 48px;
      align-items: center;
      gap: 10px;
      font-size: 12px;
    }
    .curve-name { color: var(--fg-2); font-variant-numeric: tabular-nums; }
    .curve-use { color: var(--fg-3); text-align: right; }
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

    .zone-tray {
      display: inline-flex;
      gap: 12px;
      padding: 5px;
      border-radius: var(--r);
    }
    .zone-btn {
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      padding: 0;
      border: 0;
      border-radius: var(--r);
      background: transparent;
      color: var(--fg-3);
      font-size: 16px;
      cursor: pointer;
      transition: color var(--t-hover) var(--ease-out);
    }
    .zone-btn:is([data-hover], [data-hot]) {
      --s-top: var(--hover-fill);
      --s-bot: var(--hover-fill);
      color: var(--fg);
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
    .stack-title { font-size: 14px; font-weight: 600; color: var(--fg); }
    .stack-sub { font-size: 12px; color: var(--fg-3); }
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
      .tracks.end .puck { transform: translateX(96px); }
      .stack-card.sibling { margin-left: 0; margin-top: 0; }
      .inline-pop { left: 16px; top: 82px; }
    }
  `,
})
export class MotionPage {
  protected readonly motion = inject(RuMotion);
  protected readonly speeds = RU_SPEEDS;
  protected readonly durations = Object.entries(RU_DURATION);
  protected readonly steps = STEPS;
  protected readonly curves = CURVES;
  protected readonly ranges = ['Day', 'Week', 'Month', 'Year'] as const;
  protected readonly tools = [
    { icon: ruBold, label: 'Bold' },
    { icon: ruItalic, label: 'Italic' },
    { icon: ruUnderline, label: 'Underline' },
    { icon: ruAlignLeft, label: 'Align left' },
    { icon: ruAlignCenter, label: 'Align center' },
    { icon: ruAlignRight, label: 'Align right' },
  ];

  protected readonly prevIcon = ruChevronLeft;
  protected readonly nextIcon = ruChevronRight;
  protected readonly replayIcon = ruRotateCcw;

  protected readonly stepIndex = signal(0);
  protected readonly stepDir = signal(1);
  protected readonly range = signal<string | null>('Week');
  protected readonly raced = signal(false);
  protected readonly toggleOn = signal(false);
  protected readonly stackOpen = signal(false);

  protected setSpeed(value: string | null): void {
    if (value != null) this.motion.setSpeed(+value);
  }

  protected step(dir: number): void {
    this.stepDir.set(dir);
    this.stepIndex.update((i) => (i + dir + STEPS.length) % STEPS.length);
  }
}
