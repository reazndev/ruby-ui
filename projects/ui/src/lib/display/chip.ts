import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';

import { RUBY_TONE_STYLES, type RubyTone } from './badge';
import { isRtl } from '../foundations/dom';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { drawnTranslate } from '../foundations/motion/drag';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';
import { layoutSize } from '../foundations/shape/box';
import { RubyShape } from '../foundations/shape/shape';
import { RubyIcon } from '../icons/icon';
import { rubyX } from '../icons/icons';
import { injectLabelOr } from '../services/labels';

/**
 * While the width clips the content, its cut side fades out instead of ending hard. The fade sits in
 * the side padding, so at full width it touches nothing.
 */
const clippedEdge = (chip: HTMLElement) => {
  const end = isRtl(chip) ? 'left' : 'right';
  return `linear-gradient(to ${end}, black calc(100% - 6px), transparent)`;
};

/**
 * Eases a chip from its old width to the width of its new content, so the chips after it slide
 * along instead of jumping. The cut edge fades while the content is wider than the chip.
 */
export function resizeChip(
  chip: HTMLElement,
  from: number,
  to: number,
  duration: number,
): Animation {
  const edge = clippedEdge(chip);
  return chip.animate(
    { width: [`${from}px`, `${to}px`], maskImage: [edge, edge] },
    { duration, easing: RUBY_EASE.io },
  );
}

/**
 * Folds a chip away to zero width with its gap pulled in, so the chips after it slide along in
 * the layout. Used by the remove button and by inputs that drop a chip from elsewhere.
 */
export function foldChip(chip: HTMLElement, duration: number): Animation {
  Object.assign(chip.style, {
    pointerEvents: 'none',
    overflow: 'clip',
    maskImage: clippedEdge(chip),
  });
  const fold = chip.animate(foldFrames(chip), { duration, easing: RUBY_EASE.io, fill: 'forwards' });
  glideWraps(chip, fold, duration);
  return fold;
}

/** The chips folding right now: several in one row move their neighbours together. */
const folding = new Set<HTMLElement>();

/**
 * As a chip folds, its neighbours slide along in the layout until one of them fits on the line above
 * and wraps there in a single frame, moving the rest of both lines with it. Those jumps glide.
 */
function glideWraps(chip: HTMLElement, fold: Animation, duration: number): void {
  const siblings = [...(chip.parentElement?.children ?? [])].filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el !== chip,
  );
  const place = (el: HTMLElement) => ({ x: el.offsetLeft, y: el.offsetTop });
  // The room the folding chips take. A sibling that moves further than this shrinks has wrapped.
  const room = () =>
    [...folding]
      .filter((el) => el.parentElement === chip.parentElement)
      .map(
        (el) => layoutSize(el)[0] + nonZeroOr(parseFloat(getComputedStyle(el).marginInlineEnd), 0),
      )
      .reduce((sum, width) => sum + width, 0);
  folding.add(chip);
  const places = new Map(siblings.map((el) => [el, place(el)]));
  let before = room();
  const follow: RubyMeasure = () => {
    const now = room();
    const step = Math.abs(before - now) + 1;
    before = now;
    const jumps = siblings.flatMap((el) => {
      const from = places.get(el)!;
      const to = place(el);
      places.set(el, to);
      const jumped = Math.abs(to.x - from.x) > step || Math.abs(to.y - from.y) > step;
      // An element with `rubyLayout` glides by itself.
      if (!jumped || el.hasAttribute('rubylayout')) {
        return [];
      }
      const at = drawnTranslate(el);
      return { el, x: from.x - to.x + at.x, y: from.y - to.y + at.y };
    });
    return () =>
      jumps.forEach(({ el, x, y }) =>
        el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], {
          duration,
          easing: RUBY_EASE.out,
        }),
      );
  };
  rubySizes.observe(chip, follow);
  const stop = () => {
    folding.delete(chip);
    rubySizes.unobserve(chip, follow);
  };
  fold.finished.then(stop, stop);
}

/** The reverse of `foldChip`: a chip that just appeared grows from zero width into its place. */
export function unfoldChip(chip: HTMLElement, duration: number): Animation {
  Object.assign(chip.style, { overflow: 'clip', maskImage: clippedEdge(chip) });
  const animation = chip.animate(foldFrames(chip).reverse(), { duration, easing: RUBY_EASE.io });
  const done = () => ['overflow', 'mask-image'].forEach((p) => chip.style.removeProperty(p));
  animation.finished.then(done, done);
  return animation;
}

/**
 * From the chip as laid out now to folded away, its gap pulled in. Ease in and out, so a chip
 * folding and one unfolding in the same row change width together and the row stays steady.
 */
function foldFrames(chip: HTMLElement): Keyframe[] {
  const width = chip.getBoundingClientRect().width;
  const gap = nonZeroOr(parseFloat(getComputedStyle(chip.parentElement ?? chip).columnGap), 0);
  return [
    {
      width: `${width}px`,
      marginInlineEnd: '0px',
      opacity: 1,
      transform: 'none',
      filter: 'blur(0)',
    },
    {
      width: '0px',
      paddingLeft: '0px',
      paddingRight: '0px',
      marginInlineEnd: `${-gap}px`,
      opacity: 0,
      transform: 'scale(0.85)',
      filter: 'blur(1.2px)',
    },
  ];
}

/**
 * - `sunken`: a −1 field pill, quiet; the default.
 * - `tint`: a tinted pill in a tone, with an optional leading dot or avatar.
 */
export type RubyChipVariant = 'sunken' | 'tint';

/**
 * A compact pill label. `removable` adds a remove button; pressing it plays the chip out
 * (width, fade, slight shrink and blur) and then emits `removed`, so the parent drops it from its
 * list afterwards. At Instant it emits at once.
 *
 *   <ruby-chip variant="tint" tone="info" removable (removed)="drop(tag)">{{ tag }}</ruby-chip>
 */
@Component({
  selector: 'ruby-chip',
  imports: [RubyIcon],
  template: `
    <ng-content select="[rubyLead]" />
    <span class="ruby-chip-label ruby-truncate ruby-control-label"><ng-content /></span>
    @if (removable()) {
      <button
        type="button"
        class="ruby-chip-x ruby-touch"
        [attr.aria-label]="removeLabel()"
        (click)="remove()"
      >
        <ruby-icon [icon]="x" />
      </button>
    }
  `,
  hostDirectives: [RubyShape],
  host: {
    class: 'ruby-chip',
    '[attr.data-variant]': 'variant()',
    '[attr.data-tone]': 'tone()',
    '[attr.data-layer]': 'variant() === "sunken" ? -1 : null',
    '[attr.data-removable]': 'removable() ? "" : null',
  },
  styles: [
    RUBY_TONE_STYLES,
    `
      /* Public knobs (docs/restyling.md): --ruby-chip-height, -padding, -gap, -radius, -font-size.
         Each is only read, with today's value as the fallback, so an unset knob changes nothing. */
      .ruby-chip {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        gap: var(--ruby-chip-gap, 6px);
        height: var(--ruby-chip-height, var(--h-sm));
        padding: 0 var(--ruby-chip-padding, 12px);
        border-radius: var(--ruby-chip-radius, var(--r));
        color: var(--fg);
        font: var(--weight) var(--ruby-chip-font-size, 13px)/1 var(--font);
        white-space: nowrap;
        vertical-align: middle;
      }
      .ruby-chip[data-removable] {
        padding-inline-end: 4px;
      }
      .ruby-chip:has(> [rubyLead]) {
        padding-inline-start: 4px;
      }
      .ruby-chip[data-variant='sunken'] {
        color: var(--fg-2);
      }
      .ruby-chip[data-variant='tint'] {
        --s-top: var(--t-bg);
        --s-bot: var(--t-bg);
        --s-ring: color-mix(in oklab, var(--t-fg) 14%, transparent);
        color: var(--t-fg);
      }
      .ruby-chip > [rubyLead] {
        display: inline-grid;
        place-items: center;
        width: calc(20px * var(--density));
        height: calc(20px * var(--density));
        border-radius: 50%;
        font-size: 14px;
      }
      .ruby-chip-label {
        min-width: 0;
      }
      .ruby-chip-x {
        position: relative;
        display: inline-grid;
        place-items: center;
        width: calc(20px * var(--density));
        height: calc(20px * var(--density));
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: inherit;
        opacity: 0.6;
        font-size: 13px;
        cursor: pointer;
        transition:
          opacity var(--t-hover) var(--ease-out),
          background-color var(--t-hover) var(--ease-out);
      }
      /* A 24px pointer target around the 20px mark (WCAG 2.5.8), same as the hit-area mixin. */
      .ruby-chip-x::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 24px;
        height: 24px;
        translate: -50% -50%;
      }
      @media (hover: hover) and (pointer: fine) {
        .ruby-chip-x:hover {
          opacity: 1;
          background-color: var(--hover-fill);
        }
      }
      .ruby-chip-x:focus-visible {
        opacity: 1;
        outline: var(--focus-width) solid var(--focus);
        outline-offset: var(--focus-offset);
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyChip {
  readonly variant = input<RubyChipVariant>('sunken');
  readonly tone = input<RubyTone>('neutral');
  readonly removable = input(false, { transform: booleanAttribute });
  readonly removeLabelOverride = input<string>(undefined, { alias: 'removeLabel' });
  readonly removeLabel = injectLabelOr(this.removeLabelOverride, 'remove');
  readonly removed = output<void>();

  protected readonly x = rubyX;
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  /** @internal True while the chip plays out, before `removed`. */
  leaving = false;

  /** Plays the chip out, then emits `removed`. */
  remove(): void {
    if (this.leaving || !this.removable()) {
      return;
    }
    this.leaving = true;
    const hadFocus = this.host.contains(document.activeElement);
    const done = () => {
      if (hadFocus) {
        this.focusNeighbour();
      }
      this.removed.emit();
    };
    if (this.motion.instant()) {
      done();
      return;
    }
    const fold = foldChip(this.host, this.motion.ms(RUBY_DURATION.move));
    const finish = () => {
      if (this.removable()) {
        done();
        return;
      }
      // The field became disabled during the fold. Keep its value and restore the chip.
      fold.cancel();
      ['pointer-events', 'overflow', 'mask-image'].forEach((p) =>
        this.host.style.removeProperty(p),
      );
      this.leaving = false;
    };
    fold.finished.then(finish, finish);
  }

  /** Keyboard removal keeps focus in the list: on the next chip's remove button, else the previous one. */
  private focusNeighbour(): void {
    const sibling = (
      el: Element | null,
      step: (e: Element) => Element | null,
    ): HTMLElement | null => {
      for (let e = el && step(el); e; e = step(e)) {
        const x = e.matches('.ruby-chip') ? e.querySelector<HTMLElement>('.ruby-chip-x') : null;
        if (x) {
          return x;
        }
      }
      return null;
    };
    (
      sibling(this.host, (e) => e.nextElementSibling) ??
      sibling(this.host, (e) => e.previousElementSibling)
    )?.focus();
  }
}
