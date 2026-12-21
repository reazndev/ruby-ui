import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';

import { type RubyIconData } from './format';
import { RubyIcon } from './icon';
import { rubyCheck, rubyLoaderCircle, rubyX } from './icons';
import { type MorphStyle } from './morph';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { isNonZero, nonZeroOr } from '../foundations/numeric';

/** What the action behind the icon is doing. */
export type RubyIconStatus = 'idle' | 'busy' | 'done' | 'error';

/** A one-off animation of the whole icon. */
export type RubyIconReaction = 'spin' | 'ring' | 'pop' | 'fly' | 'shake';

const STATUS_ICON: Record<Exclude<RubyIconStatus, 'idle'>, RubyIconData> = {
  busy: rubyLoaderCircle,
  done: rubyCheck,
  error: rubyX,
};

/** The reaction `play()` uses for an icon when none is set. Anything else pops. */
const REACTION_FOR: Readonly<Partial<Record<string, RubyIconReaction>>> = {
  bell: 'ring',
  send: 'fly',
  'refresh-cw': 'spin',
  'rotate-cw': 'spin',
};

/** One turn of the busy spinner, in ms at speed ×1. */
const SPIN = 800;

type Keyframes = Keyframe[];

/** Reactions as keyframes, a base duration (ms at speed ×1) and a curve. */
const REACTIONS: Record<RubyIconReaction, { frames: Keyframes; ms: number; easing: string }> = {
  spin: {
    frames: [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
    ms: 640,
    easing: RUBY_EASE.io,
  },
  ring: {
    frames: [
      { transform: 'rotate(12deg)', transformOrigin: '50% 12%' },
      { transform: 'rotate(0)', transformOrigin: '50% 12%' },
    ],
    ms: RUBY_DURATION.enter,
    easing: RUBY_EASE.out,
  },
  pop: {
    frames: [{ transform: 'scale(0.85)' }, { transform: 'scale(1)' }],
    ms: RUBY_DURATION.enter,
    easing: RUBY_EASE.out,
  },
  // Out to the top right, back in from the bottom left.
  fly: {
    frames: [
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.5, 0, .9, .5)' },
      { transform: 'translate(0.6em, -0.6em)', opacity: 0, offset: 0.4 },
      { transform: 'translate(-0.6em, 0.6em)', opacity: 0, offset: 0.42, easing: RUBY_EASE.out },
      { transform: 'none', opacity: 1 },
    ],
    ms: 680,
    easing: 'linear',
  },
  shake: {
    frames: [{ transform: 'rotate(-8deg)' }, { transform: 'rotate(0)' }],
    ms: RUBY_DURATION.enter,
    easing: RUBY_EASE.out,
  },
};

/**
 * An icon that shows what its action is doing, for buttons and toasts. `busy` draws a spinner,
 * `done` a check that pops, `error` an X that straightens; `idle` shows `icon`. Each change morphs
 * from what is on screen. `play()` runs a one-off reaction: the bell rings, send flies off and
 * back, refresh spins, anything else pops.
 *
 *   <ruby-icon-state [icon]="rubyCopy" [state]="copied() ? 'done' : 'idle'" />
 *   <ruby-icon-state #bell [icon]="rubyBell" />  …  (click)="bell.play()"
 *
 * Everything runs at the global motion speed and does nothing at Instant.
 */
@Component({
  selector: 'ruby-icon-state',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-icon
    #glyph
    [icon]="shown()"
    [morph]="morph()"
  />`,
  styles: `
    :host {
      display: inline-block;
      flex: none;
      width: 1em;
      height: 1em;
      vertical-align: -0.125em;
    }
    ruby-icon {
      display: block;
      vertical-align: 0;
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class RubyIconState {
  readonly icon = input.required<RubyIconData>();
  readonly state = input<RubyIconStatus>('idle');
  /** How the icon morphs between states (see `ruby-icon`). */
  readonly morph = input<MorphStyle>('stagger');
  /** The reaction `play()` runs. By default it follows the icon. */
  readonly reaction = input<RubyIconReaction>();

  protected readonly shown = computed(() => {
    const state = this.state();
    return state === 'idle' ? this.icon() : STATUS_ICON[state];
  });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly glyph = viewChild.required<unknown, ElementRef<HTMLElement>>('glyph', {
    read: ElementRef,
  });
  private readonly motion = inject(RubyMotion);
  private spinning?: Animation;
  /** The spinner easing to rest after `busy`. */
  private landing?: Animation;
  private reacting?: Animation;

  constructor() {
    let previous: RubyIconStatus | undefined;
    effect(() => {
      const state = this.state();
      // A spinner under way takes on a new speed, and stops at Instant.
      this.motion.factor();
      untracked(() => {
        if (previous !== undefined && state !== previous) {
          this.enter(state, previous);
        } else if (state === 'busy') {
          this.startSpin();
        }
        previous = state;
      });
    });
    inject(DestroyRef).onDestroy(() => {
      this.spinning?.cancel();
      this.landing?.cancel();
      this.reacting?.cancel();
    });
  }

  /** Runs the reaction once. */
  play(reaction = this.reaction() ?? REACTION_FOR[this.icon().name] ?? 'pop'): void {
    this.react(reaction, 0);
  }

  private enter(state: RubyIconStatus, from: RubyIconStatus): void {
    if (from === 'busy') {
      this.stopSpin();
    }
    // The reaction lands as the new icon finishes drawing on.
    const landing = this.motion.ms(RUBY_DURATION.morph) * 0.5;
    if (state === 'busy') {
      this.startSpin();
    } else if (state === 'done') {
      this.react('pop', landing);
    } else if (state === 'error') {
      this.react('shake', landing);
    }
  }

  private react(reaction: RubyIconReaction, delay: number): void {
    const { frames, ms, easing } = REACTIONS[reaction];
    const duration = this.motion.ms(ms);
    this.reacting?.cancel();
    if (!isNonZero(duration) || typeof this.host.animate !== 'function') {
      return;
    }
    this.reacting = this.host.animate(frames, { duration, delay, easing });
  }

  private startSpin(): void {
    const period = this.motion.ms(SPIN);
    const el = this.glyph().nativeElement;
    const angle = this.angle();
    this.spinning?.cancel();
    this.landing?.cancel();
    this.spinning = undefined;
    if (!isNonZero(period) || typeof el.animate !== 'function') {
      return;
    }
    this.spinning = el.animate(
      [{ transform: `rotate(${angle}deg)` }, { transform: `rotate(${angle + 360}deg)` }],
      { duration: period, iterations: Infinity },
    );
  }

  /** How far the spinner is turned on screen, in degrees from 0 to 360. */
  private angle(): number {
    if (!this.spinning && this.landing?.playState !== 'running') {
      return 0;
    }
    const { transform } = getComputedStyle(this.glyph().nativeElement);
    if (transform === 'none') {
      return 0;
    }
    const { a, b } = new DOMMatrixReadOnly(transform);
    return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  }

  /**
   * Brings the spinner to rest upright without a jerk: it keeps turning to the next full turn at
   * least half a turn away, starting at the speed it spun at and easing out.
   */
  private stopSpin(): void {
    const spin = this.spinning;
    if (!spin) {
      return;
    }
    const period = nonZeroOr(Number(spin.effect?.getTiming().duration), 1);
    const angle = this.angle();
    this.spinning = undefined;
    spin.cancel();
    const duration = this.motion.ms(RUBY_DURATION.morph);
    if (!isNonZero(duration)) {
      return;
    }
    const end = angle < 180 ? 360 : 720;
    // Initial slope of the curve = spin speed × duration / distance, so the speed carries over.
    const slope = ((360 / period) * duration) / (end - angle);
    this.landing = this.glyph().nativeElement.animate(
      [{ transform: `rotate(${angle}deg)` }, { transform: `rotate(${end}deg)` }],
      {
        duration,
        easing: `cubic-bezier(0.3, ${Math.min(1, 0.3 * slope).toFixed(3)}, 0.4, 1)`,
      },
    );
  }
}
