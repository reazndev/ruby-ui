import { afterRenderEffect, Component, computed, ElementRef, inject, signal } from '@angular/core';
import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubyPromptComposer } from '@reazndev/ruby-ui/ai';
import { RubySlider, RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import { rubyCheck, rubyPaperclip, rubyPlus } from '@reazndev/ruby-ui/icons';
import { RubyCardImports, RubySurface } from '@reazndev/ruby-ui/layout';
import { RubySettingsImports } from '@reazndev/ruby-ui/patterns';
import { RubyCalendar } from '@reazndev/ruby-ui/pickers';
import { press } from '@showcase/browse/previews/sim';

import { Director, FRAME } from '../film/director';
import { Stage } from '../film/stage';

const LOOP = 14;
/** When each part gives way to the next, and the ruby element that stays in the middle of it. */
const PARTS = [
  { id: 'mark', until: 1.9, held: '.mark' },
  { id: 'button', until: 4, held: '[data-cue="deploy"]' },
  { id: 'switch', until: 5.9, held: '.held .track' },
  { id: 'slider', until: 8, held: '.fill' },
  { id: 'calendar', until: 10.1, held: '.ruby-cal-day' },
  { id: 'composer', until: 12.2, held: '.ruby-composer-send' },
  { id: 'mark', until: LOOP + 1.9, held: '.mark' },
] as const;

/** The days of the calendar, and when each one slides into the middle. */
const DAYS = [
  { at: -9, day: 9 },
  { at: 8.6, day: 10 },
  { at: 9.25, day: 17 },
] as const;
const SLIDE = 0.42;
const december = (day: number) => new Date(2026, 11, day);

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (p: number) => (1 - Math.cos(Math.PI * clamp(p))) / 2;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const between = (t: number, from: number, to: number) => clamp((t - from) / (to - from));

type Box = Pick<DOMRect, 'x' | 'y' | 'width' | 'height'>;
const sizeOf = ({ width, height }: Box) => ({ width, height });

/** One ruby control stays in the middle of the frame while the interface around it changes. */
@Component({
  selector: 'media-held',
  imports: [
    RubyButton,
    RubyCalendar,
    RubyCardImports,
    RubyIconButton,
    RubyPromptComposer,
    RubySettingsImports,
    RubySlider,
    RubySlidingNumber,
    RubySurface,
    RubySwitch,
    Stage,
  ],
  template: `
    <media-stage [director]="director">
      <div
        class="capsule"
        rubySurface="1"
        paint="primary"
      >
        <ruby-sliding-number [value]="slid()" />
      </div>

      <div
        class="part"
        data-part="mark"
      >
        <div class="mark">
          <img
            src="brand/ruby-ui.png"
            alt=""
            [style.rotate.deg]="60 * opened() - 60"
          />
          <div
            class="name"
            [style.width.px]="opened() * 246"
            [style.--fade.px]="(1 - opened()) * 60"
          >
            <span [style.opacity]="opened()">rubyui</span>
          </div>
        </div>
      </div>

      <div
        class="part"
        data-part="button"
      >
        <ruby-card class="release">
          <div rubyCardHeader>Release 2.4</div>
          <p>Three services, twelve commits.</p>
          <div class="actions">
            <button
              data-cue="deploy"
              rubyButton
              size="lg"
              variant="primary"
              [icon]="deployed() ? check : plus"
              >{{ deployed() ? 'Deployed' : 'Deploy' }}</button
            >
            <button
              rubyButton
              size="lg"
              >Not now</button
            >
          </div>
        </ruby-card>
      </div>

      <div
        class="part"
        data-part="switch"
      >
        <ruby-settings-section heading="Notifications">
          <ruby-settings-row
            label="Mentions"
            description="When someone writes your name."
            ><ruby-switch [checked]="mentions()"
          /></ruby-settings-row>
          <ruby-settings-row
            label="Deploys"
            description="When a release goes live."
            ><ruby-switch
              class="held"
              [checked]="true"
          /></ruby-settings-row>
          <ruby-settings-row
            label="Digest"
            description="A summary on Monday morning."
            ><ruby-switch [checked]="digest()"
          /></ruby-settings-row>
        </ruby-settings-section>
      </div>

      <div
        class="part"
        data-part="slider"
      >
        <ruby-slider
          [value]="amount()"
          label="Blur"
        />
      </div>

      <div
        class="part"
        data-part="calendar"
      >
        <ruby-calendar [date]="day()" />
      </div>

      <div
        class="part"
        data-part="composer"
      >
        <ruby-prompt-composer
          look="tray"
          [value]="prompt()"
          [streaming]="sent()"
        >
          <button
            rubyIconButton
            round
            [icon]="clip"
            aria-label="Attach a file"
          ></button>
        </ruby-prompt-composer>
      </div>
    </media-stage>
  `,
  styles: `
    .capsule,
    .part {
      position: absolute;
      top: 0;
      left: 0;
    }
    .capsule {
      --r: 999px;
      display: grid;
      place-items: center;
      border-radius: 999px;
    }
    /* The same type as a day of the calendar, which it takes over from. */
    .capsule ruby-sliding-number {
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      zoom: 1.25;
      opacity: var(--covering);
    }
    .part {
      will-change: transform;
    }
    .mark {
      display: flex;
      align-items: center;
    }
    .mark img {
      width: 88px;
      height: 88px;
    }
    .name {
      display: flex;
      justify-content: flex-end;
      overflow: clip;
      height: 110px;
      mask-image: linear-gradient(90deg, transparent, #000 var(--fade));
    }
    .name span {
      flex: none;
      padding-right: 6px;
      font-size: 80px;
      line-height: 104px;
      letter-spacing: -0.045em;
      font-weight: 800;
    }
    /* Each part fits between the frame's edge and the ruby element in the middle. */
    .release {
      width: 272px;
      zoom: 1.3;
    }
    .release p {
      margin: 0 0 14px;
      color: var(--fg-2);
      font-size: 14px;
    }
    .actions {
      display: grid;
      gap: 8px;
    }
    ruby-settings-section {
      width: 292px;
      zoom: 1.1;
    }
    ruby-slider {
      width: 380px;
      --ruby-slider-height: 52px;
      --ruby-slider-font-size: 20px;
    }
    ruby-calendar {
      zoom: 1.25;
    }
    ruby-prompt-composer {
      width: 260px;
      zoom: 1.2;
    }
  `,
})
export class Held {
  protected readonly plus = rubyPlus;
  protected readonly check = rubyCheck;
  protected readonly clip = rubyPaperclip;
  protected readonly deployed = signal(false);
  protected readonly mentions = signal(true);
  protected readonly digest = signal(false);
  protected readonly amount = signal(34);
  protected readonly day = signal<Date | undefined>(december(9));
  /** The day on the capsule while the calendar slides under it. */
  protected readonly slid = signal(9);
  protected readonly prompt = signal('');
  protected readonly sent = signal(false);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly director = new Director({
    duration: LOOP,
    start: { x: FRAME.width / 2, y: FRAME.height / 2, scale: 1 },
    cues: [
      [2.9, () => press(this.host.querySelector('[data-cue="deploy"]'))],
      [3.15, () => press(this.host.querySelector('[data-cue="deploy"]'), false)],
      [3.2, () => this.deployed.set(true)],
      [4.7, () => this.digest.set(true)],
      [5.2, () => this.mentions.set(false)],
      [6.6, () => this.amount.set(72)],
      ...DAYS.slice(1).flatMap(
        ({ at, day }) =>
          [
            [
              at,
              () => {
                this.day.set(undefined);
                this.slid.set(day);
              },
            ],
            [at + SLIDE, () => this.day.set(december(day))],
          ] as const,
      ),
      ...[...'Round the corners'].map(
        (_, i) =>
          [10.5 + i * 0.045, () => this.prompt.set('Round the corners'.slice(0, i + 1))] as const,
      ),
      [11.6, () => this.sent.set(true)],
      // Back to the first day while the calendar is out of sight, so the loop closes.
      [11, () => this.day.set(december(9))],
      [11, () => this.slid.set(9)],
    ],
  });

  /** How far the name is out from behind the mark. */
  protected readonly opened = computed(() => {
    const t = this.director.time();
    return t < 6 ? 1 - ease(between(t, 0.9, 1.6)) : ease(between(t, 12.6, 13.3));
  });

  constructor() {
    afterRenderEffect(() => this.arrange(this.director.time()));
  }

  /** Centres every part on its ruby element, then fades and stretches from one to the next. */
  private arrange(t: number): void {
    const index = PARTS.findIndex((part) => t < part.until);
    const boxes = new Map(
      PARTS.map(({ id, held }) => [
        id,
        this.centre(id, id === 'calendar' ? this.dayBox(t) : this.box(id, held)),
      ]),
    );
    for (const { id } of PARTS) {
      const shown = Math.max(
        ...PARTS.map((part, i) => {
          if (part.id !== id) {
            return 0;
          }
          const start = PARTS[i - 1]?.until ?? -9;
          return (
            ease(between(t, start + 0.16, start + 0.56)) *
            (1 - ease(between(t, part.until - 0.36, part.until - 0.06)))
          );
        }),
      );
      const element = this.part(id);
      element.style.opacity = String(shown);
      element.style.filter = shown > 0 && shown < 1 ? `blur(${(1 - shown) * 5}px)` : '';
    }
    // The nearest change: this part's end, or the one before it.
    const start = PARTS[index - 1]?.until ?? -9;
    const change = t - start < PARTS[index].until - t ? index - 1 : index;
    const capsule = this.host.querySelector<HTMLElement>('.capsule');
    const from = boxes.get(PARTS[change]?.id);
    const to = boxes.get(PARTS[change + 1]?.id);
    if (!capsule || !from || !to) {
      return;
    }
    const local = t - PARTS[change].until;
    const p = ease(between(local, -0.24, 0.34));
    const width = mix(from.width, to.width, p);
    const height = mix(from.height, to.height, p);
    // While the calendar slides, the capsule covers the day that leaves and the one that arrives.
    const covering = Math.max(
      ...DAYS.map(
        ({ at }) =>
          between(t, at - 0.1, at) * (1 - between(t, at + SLIDE + 0.06, at + SLIDE + 0.2)),
      ),
    );
    capsule.style.setProperty('--covering', covering > 0 ? '1' : '0');
    capsule.style.zIndex = covering > 0 ? '1' : '';
    capsule.style.opacity = local > -0.36 && local < 0.56 ? '1' : String(covering);
    capsule.style.width = `${width}px`;
    capsule.style.height = `${height}px`;
    capsule.style.translate = `${(FRAME.width - width) / 2}px ${(FRAME.height - height) / 2}px`;
  }

  /** Moves a part so that the box is in the middle of the frame. */
  private centre(id: string, box: Box): { width: number; height: number } {
    const element = this.part(id);
    const [x = 0, y = 0] = element.style.translate.split(' ').map(parseFloat);
    element.style.translate = `${(x || 0) + FRAME.width / 2 - box.x - box.width / 2}px ${
      (y || 0) + FRAME.height / 2 - box.y - box.height / 2
    }px`;
    // The mark becomes a disc as wide as its body, inside the teeth.
    return id === 'mark' ? { width: 62, height: 62 } : { width: box.width, height: box.height };
  }

  private box(id: string, selector: string): Box {
    const target = this.part(id).querySelector(selector);
    if (!target) {
      throw new Error(`Nothing to hold in ${id}: ${selector}`);
    }
    return target.getBoundingClientRect();
  }

  /** The day in the middle, or the place between two days during a slide. */
  private dayBox(t: number): Box {
    const index = DAYS.filter(({ at }) => at <= t).length - 1;
    const [from, to] = [DAYS[Math.max(0, index - 1)], DAYS[index]].map(({ day }) =>
      this.box('calendar', `[data-date="${december(day).getTime()}"]`),
    );
    const p = ease(between(t, DAYS[index].at, DAYS[index].at + SLIDE));
    return { ...sizeOf(to), x: mix(from.x, to.x, p), y: mix(from.y, to.y, p) };
  }

  private part(id: string): HTMLElement {
    const element = this.host.querySelector<HTMLElement>(`[data-part="${id}"]`);
    if (!element) {
      throw new Error(`No part named ${id}`);
    }
    return element;
  }
}
