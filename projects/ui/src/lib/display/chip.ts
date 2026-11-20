import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
  output,
} from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuShape } from '../foundations/shape/shape';
import { RuIcon } from '../icons/icon';
import { ruX } from '../icons/icons';
import { RU_TONE_STYLES, RuTone } from './badge';

/**
 * - `sunken`: a −1 field pill, quiet; the default.
 * - `raised`: a +1 control pill.
 * - `tint`: a tinted pill in a tone, with an optional leading dot or avatar.
 */
export type RuChipVariant = 'sunken' | 'raised' | 'tint';

/**
 * A compact pill label. `removable` adds a remove button; pressing it plays the chip out
 * (width, fade, slight shrink and blur) and then emits `removed`, so the parent drops it from its
 * list afterwards. At Instant it emits at once.
 *
 *   <ru-chip variant="tint" tone="info" removable (removed)="drop(tag)">{{ tag }}</ru-chip>
 */
@Component({
  selector: 'ru-chip',
  imports: [RuIcon],
  template: `
    <ng-content select="[ruLead]" />
    <span class="ru-chip-label"><ng-content /></span>
    @if (removable()) {
      <button type="button" class="ru-chip-x" [attr.aria-label]="removeLabel()" (click)="remove()">
        <ru-icon [icon]="x" />
      </button>
    }
  `,
  hostDirectives: [RuShape],
  host: {
    class: 'ru-chip',
    '[attr.data-variant]': 'variant()',
    '[attr.data-tone]': 'tone()',
    '[attr.data-layer]': 'variant() === "raised" ? 1 : variant() === "sunken" ? -1 : null',
    '[attr.data-paint]': 'variant() === "raised" ? "control" : null',
    '[attr.data-removable]': 'removable() ? "" : null',
  },
  styles: [
    RU_TONE_STYLES,
    `
      .ru-chip {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: var(--h-sm);
        padding: 0 12px;
        border-radius: var(--r);
        color: var(--fg);
        font: var(--weight) 13px/1 var(--font);
        white-space: nowrap;
        vertical-align: middle;
      }
      .ru-chip[data-removable] { padding-right: 4px; }
      .ru-chip:has(> [ruLead]) { padding-left: 4px; }
      .ru-chip[data-variant='sunken'] { color: var(--fg-2); }
      .ru-chip[data-variant='tint'] {
        --s-top: var(--t-bg);
        --s-bot: var(--t-bg);
        --s-ring: color-mix(in oklab, var(--t-fg) 14%, transparent);
        color: var(--t-fg);
      }
      .ru-chip > [ruLead] {
        display: inline-grid;
        place-items: center;
        width: calc(20px * var(--density));
        height: calc(20px * var(--density));
        border-radius: 50%;
        font-size: 14px;
      }
      .ru-chip-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
      .ru-chip-x {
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
      .ru-chip-x::before { content: ''; position: absolute; top: 50%; left: 50%; width: 24px; height: 24px; translate: -50% -50%; }
      /* Fingers need 40px; the target grows past the chip, the mark stays 20px. */
      @media (pointer: coarse) { .ru-chip-x::before { width: 40px; height: 40px; } }
      .ru-chip-x:hover { opacity: 1; background-color: var(--hover-fill); }
      .ru-chip-x:focus-visible { opacity: 1; outline: var(--focus-width) solid var(--focus); outline-offset: var(--focus-offset); }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuChip {
  readonly variant = input<RuChipVariant>('sunken');
  readonly tone = input<RuTone>('neutral');
  readonly removable = input(false, { transform: booleanAttribute });
  readonly removeLabel = input('Remove');
  readonly removed = output<void>();

  protected readonly x = ruX;
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private leaving = false;

  /** Plays the chip out, then emits `removed`. */
  remove(): void {
    if (this.leaving) return;
    this.leaving = true;
    const hadFocus = this.host.contains(document.activeElement);
    const done = () => {
      if (hadFocus) this.focusNeighbour();
      this.removed.emit();
    };
    if (this.motion.instant()) {
      done();
      return;
    }
    const width = this.host.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(this.host.parentElement ?? this.host).columnGap) || 0;
    Object.assign(this.host.style, { pointerEvents: 'none', overflow: 'clip' });
    this.host
      .animate(
        [
          { width: `${width}px`, marginRight: '0px', opacity: 1, transform: 'none', filter: 'blur(0)' },
          { width: '0px', paddingLeft: '0px', paddingRight: '0px', marginRight: `${-gap}px`, opacity: 0, transform: 'scale(0.85)', filter: 'blur(1.2px)' },
        ],
        { duration: this.motion.ms(RU_DURATION.enter), easing: RU_EASE.out, fill: 'forwards' },
      )
      .finished.then(done, done);
  }

  /** Keyboard removal keeps focus in the list: on the next chip's remove button, else the previous one. */
  private focusNeighbour(): void {
    const sibling = (el: Element | null, step: (e: Element) => Element | null): HTMLElement | null => {
      for (let e = el && step(el); e; e = step(e)) {
        const x = e.matches('.ru-chip') ? e.querySelector<HTMLElement>('.ru-chip-x') : null;
        if (x) return x;
      }
      return null;
    };
    (sibling(this.host, (e) => e.nextElementSibling) ?? sibling(this.host, (e) => e.previousElementSibling))?.focus();
  }
}
