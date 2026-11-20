import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuIconData } from './format';
import { RuIcon } from './icon';
import { ruCheck, ruLoaderCircle, ruX } from './icons';
import { MorphStyle } from './morph';

/** What the action behind the icon is doing. */
export type RuIconStatus = 'idle' | 'busy' | 'done' | 'error';

/** A one-off animation of the whole icon. */
export type RuIconReaction = 'spin' | 'ring' | 'pop' | 'fly' | 'shake';

const STATUS_ICON: Record<Exclude<RuIconStatus, 'idle'>, RuIconData> = {
  busy: ruLoaderCircle,
  done: ruCheck,
  error: ruX,
};

/** The reaction `play()` uses for an icon when none is set. Anything else pops. */
const REACTION_FOR: Readonly<Record<string, RuIconReaction>> = {
  bell: 'ring',
  send: 'fly',
  'refresh-cw': 'spin',
  'rotate-cw': 'spin',
};

/** One turn of the busy spinner, in ms at speed ×1. */
const SPIN = 800;

type Keyframes = Keyframe[];

/** Reactions as keyframes, a base duration (ms at speed ×1) and a curve. */
const REACTIONS: Record<RuIconReaction, { frames: Keyframes; ms: number; easing: string }> = {
  spin: {
    frames: [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
    ms: 640,
    easing: RU_EASE.io,
  },
  // A damped swing about the top of the bell.
  ring: {
    frames: [0, 16, -12, 8, -5, 2, 0].map((deg) => ({
      transform: `rotate(${deg}deg)`,
      transformOrigin: '50% 12%',
    })),
    ms: 760,
    easing: RU_EASE.out,
  },
  pop: {
    frames: [
      { transform: 'scale(1)' },
      { transform: 'scale(0.8)', offset: 0.2 },
      { transform: 'scale(1.14)', offset: 0.5 },
      { transform: 'scale(0.97)', offset: 0.75 },
      { transform: 'scale(1)' },
    ],
    ms: 480,
    easing: 'linear',
  },
  // Out to the top right, back in from the bottom left.
  fly: {
    frames: [
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.5, 0, .9, .5)' },
      { transform: 'translate(0.6em, -0.6em)', opacity: 0, offset: 0.4 },
      { transform: 'translate(-0.6em, 0.6em)', opacity: 0, offset: 0.42, easing: RU_EASE.out },
      { transform: 'none', opacity: 1 },
    ],
    ms: 680,
    easing: 'linear',
  },
  // Skiper's "it stopped" wobble: −15°, +5°, −2°, rest.
  shake: {
    frames: [
      { transform: 'rotate(0)' },
      { transform: 'rotate(-15deg)', offset: 0.25 },
      { transform: 'rotate(5deg)', offset: 0.55 },
      { transform: 'rotate(-2deg)', offset: 0.8 },
      { transform: 'rotate(0)' },
    ],
    ms: 600,
    easing: 'linear',
  },
};

/**
 * An icon that shows what its action is doing, for buttons and toasts. `busy` draws a spinner,
 * `done` a check that pops, `error` an X that shakes; `idle` shows `icon`. Each change morphs
 * from what is on screen. `play()` runs a one-off reaction: the bell rings, send flies off and
 * back, refresh spins, anything else pops.
 *
 *   <ru-icon-state [icon]="ruCopy" [state]="copied() ? 'done' : 'idle'" />
 *   <ru-icon-state #bell [icon]="ruBell" />  …  (click)="bell.play()"
 *
 * Everything runs at the global motion speed and does nothing at Instant.
 */
@Component({
  selector: 'ru-icon-state',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-icon #glyph [icon]="shown()" [morph]="morph()" />`,
  styles: `
    :host {
      display: inline-block;
      flex: none;
      width: 1em;
      height: 1em;
      vertical-align: -0.125em;
    }
    ru-icon {
      display: block;
      vertical-align: 0;
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class RuIconState {
  readonly icon = input.required<RuIconData>();
  readonly state = input<RuIconStatus>('idle');
  /** How the icon morphs between states (see `ru-icon`). */
  readonly morph = input<MorphStyle>('stagger');
  /** The reaction `play()` runs. By default it follows the icon. */
  readonly reaction = input<RuIconReaction>();

  protected readonly shown = computed(() => {
    const state = this.state();
    return state === 'idle' ? this.icon() : STATUS_ICON[state];
  });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly glyph = viewChild.required('glyph', { read: ElementRef<HTMLElement> });
  private readonly motion = inject(RuMotion);
  private spinning?: Animation;
  private reacting?: Animation;

  constructor() {
    let previous: RuIconStatus | undefined;
    effect(() => {
      const state = this.state();
      untracked(() => {
        if (previous !== undefined && state !== previous) this.enter(state, previous);
        else if (state === 'busy') this.startSpin();
        previous = state;
      });
    });
    inject(DestroyRef).onDestroy(() => {
      this.spinning?.cancel();
      this.reacting?.cancel();
    });
  }

  /** Runs the reaction once. */
  play(reaction = this.reaction() ?? REACTION_FOR[this.icon().name] ?? 'pop'): void {
    this.react(reaction, 0);
  }

  private enter(state: RuIconStatus, from: RuIconStatus): void {
    if (from === 'busy') this.stopSpin();
    // The reaction lands as the new icon finishes drawing on.
    const landing = this.motion.ms(RU_DURATION.morph) * 0.5;
    if (state === 'busy') this.startSpin();
    else if (state === 'done') this.react('pop', landing);
    else if (state === 'error') this.react('shake', landing);
  }

  private react(reaction: RuIconReaction, delay: number): void {
    const { frames, ms, easing } = REACTIONS[reaction];
    const duration = this.motion.ms(ms);
    this.reacting?.cancel();
    if (!duration || !this.host.animate) return;
    this.reacting = this.host.animate(frames, { duration, delay, easing });
  }

  private startSpin(): void {
    const period = this.motion.ms(SPIN);
    const el = this.glyph().nativeElement;
    if (!period || !el.animate) return;
    this.spinning?.cancel();
    this.spinning = el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], {
      duration: period,
      iterations: Infinity,
    });
  }

  /**
   * Brings the spinner to rest upright without a jerk: it keeps turning to the next full turn at
   * least half a turn away, starting at the speed it spun at and easing out.
   */
  private stopSpin(): void {
    const spin = this.spinning;
    if (!spin) return;
    this.spinning = undefined;
    const period = Number(spin.effect?.getTiming().duration) || 1;
    const angle = ((Number(spin.currentTime) % period) / period) * 360;
    spin.cancel();
    const duration = this.motion.ms(RU_DURATION.morph);
    if (!duration) return;
    const end = angle < 180 ? 360 : 720;
    // Initial slope of the curve = spin speed × duration / distance, so the speed carries over.
    const slope = ((360 / period) * duration) / (end - angle);
    this.glyph().nativeElement.animate(
      [{ transform: `rotate(${angle}deg)` }, { transform: `rotate(${end}deg)` }],
      { duration, easing: `cubic-bezier(0.3, ${Math.min(1, 0.3 * slope).toFixed(3)}, 0.4, 1)` },
    );
  }
}
