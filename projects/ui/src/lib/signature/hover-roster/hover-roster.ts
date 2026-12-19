import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgpRovingFocusGroup, NgpRovingFocusItem } from 'ng-primitives/roving-focus';

import { RubyLetterRoll } from './letter-roll';
import { FAN_STAGGER } from '../../display/avatar-group';
import { RubyContentSwap } from '../../effects/content-swap';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { RubyHoverZone } from '../../foundations/interactions/hover-zone';
import { RubyInteractive } from '../../foundations/interactions/interactive';
import { motionBlur } from '../../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { RubyShapeAnimator } from '../../foundations/shape/animator';
import { RubyShape } from '../../foundations/shape/shape';
import { relatedNode, requireElement } from '../../foundations/targets';
import { ringBiteShape } from '../../layout/kinds';
import { RubyShapeClip } from '../../layout/shape-clip';
import { injectRubyLabels } from '../../services/labels';
import { RubyAutoFit } from '../shared/auto-fit';

export interface RubyRosterPerson {
  readonly name: string;
  /** Photo URL. Without one the avatar shows initials on the person's hue. */
  readonly image?: string;
  /** A palette hue (`ruby`, `teal`, `amber`…). Defaults cycle through the palette. */
  readonly hue?: string;
}

/**
 * - `display`: a hero-sized name that rolls, and a ruby dot that springs to the hot avatar.
 * - `tray`: round-square avatars in a well; the hot one grows and the name below rolls letter by letter.
 * - `stack`: overlapping circles that fan apart on hover, with a tooltip that slides between them.
 */
export type RubyRosterVariant = 'display' | 'tray' | 'stack';

const HUES = ['ruby', 'teal', 'amber', 'indigo', 'green', 'violet', 'orange', 'cyan'];

/**
 * An avatar group that answers the pointer: the nearest avatar is always the hot one (no dead
 * zones), and its name rolls in the direction of travel. Arrow keys move between avatars.
 * While loading under `rubySkeleton` the avatars become bones and the group label stays.
 *
 *   <ruby-roster [people]="team" variant="stack" label="Design" [max]="5" (picked)="open($event)" />
 */
@Component({
  selector: 'ruby-roster',
  imports: [
    NgpRovingFocusGroup,
    NgpRovingFocusItem,
    RubyShape,
    RubyInteractive,
    RubyHoverZone,
    RubyIndicator,
    RubyShapeClip,
    RubyLetterRoll,
    RubyContentSwap,
    RubyAutoFit,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #row
      class="row"
      role="group"
      [attr.aria-label]="label() || null"
      rubyShape
      [attr.data-layer]="variant() === 'tray' ? -1 : null"
      ngpRovingFocusGroup
      ngpRovingFocusGroupOrientation="horizontal"
      #zone="rubyHoverZone"
      rubyHoverZone=".item"
      (rubyHoverZoneChange)="hovered.set($event ? +$event.dataset['i']! : null)"
      (focusout)="leaveFocus($event, zone)"
    >
      @if (variant() === 'display') {
        <span
          class="dot"
          [rubyIndicator]="activeItem()"
        ></span>
      }
      @for (p of shown(); track p.name; let i = $index) {
        <button
          #item
          type="button"
          class="item"
          ngpRovingFocusItem
          rubyInteractive
          [attr.aria-label]="p.name"
          [attr.data-i]="i"
          [attr.data-active]="active() === i ? '' : null"
          [style.--i]="i"
          (focus)="focused.set(i); zone.set(item)"
          (click)="picked.emit(p)"
        >
          <span
            #face
            class="face"
            [rubyShape]="biteKind()"
            [rubyShapeTarget]="biteOf(i)"
            [style.--face]="'var(--' + hue(p, i) + '-700)'"
            [style.color]="'var(--' + hue(p, i) + '-on)'"
          >
            @if (p.image) {
              <img
                rubyShapeClip
                [src]="p.image"
                alt=""
              />
            } @else {
              {{ initials(p.name) }}
            }
          </span>
        </button>
      }
      @if (more()) {
        <span
          #item
          class="item more"
          role="img"
          [attr.aria-label]="moreName()"
          [attr.data-i]="shown().length"
          [attr.data-active]="active() === shown().length ? '' : null"
          [style.--i]="shown().length"
        >
          <span
            #face
            class="face"
            [rubyShape]="biteKind()"
            >+{{ more() }}</span
          >
        </span>
      }
      @if (variant() === 'stack') {
        <span
          #tip
          class="tip-anchor"
          aria-hidden="true"
          [attr.data-on]="active() !== null ? '' : null"
          [style.--at]="tipAt()"
        >
          <span
            class="tip"
            rubyShape
            data-layer="1"
          >
            <ruby-content-swap
              [key]="tipKey()"
              [direction]="direction()"
              >{{ nameAt(tipAt()) }}</ruby-content-swap
            >
          </span>
        </span>
      }
    </div>
    @if (variant() === 'display') {
      <ruby-letter-roll
        class="name"
        rubySkeletonSkip
        [class.idle]="active() === null"
        [text]="name()"
        [direction]="direction()"
        [rubyAutoFit]="name()"
        [rubyAutoFitMax]="60"
      />
    } @else if (variant() === 'tray') {
      <ruby-letter-roll
        class="name"
        rubySkeletonSkip
        [class.idle]="active() === null"
        [text]="name()"
        [direction]="direction()"
      />
    }
  `,
  styleUrl: './hover-roster.scss',
  host: { class: 'ruby-roster', '[attr.data-variant]': 'variant()' },
})
export class RubyRoster {
  private readonly t = injectRubyLabels();
  readonly people = input.required<readonly RubyRosterPerson[]>();
  readonly variant = input<RubyRosterVariant>('display');
  /** The group's name, shown while no avatar is hot. */
  readonly label = input('');
  /** How many avatars to show; the rest gather in a `+N` chip. All by default. */
  readonly max = input(Infinity);
  readonly picked = output<RubyRosterPerson>();

  protected readonly hovered = signal<number | null>(null);
  protected readonly focused = signal<number | null>(null);
  protected readonly active = computed(() => this.hovered() ?? this.focused());
  protected readonly shown = computed(() => this.people().slice(0, this.max()));
  protected readonly more = computed(() => this.people().length - this.shown().length);
  protected readonly moreName = computed(() => this.t.moreCount(this.more()));
  protected readonly name = computed(() => {
    const i = this.active();
    return i === null ? this.label() : this.nameAt(i);
  });
  /** 1 when the hot avatar moved right, -1 when it moved left; kept while nothing is hot. */
  protected readonly direction = linkedSignal<number | null, number>({
    source: this.active,
    computation: (next, prev) => {
      const from = prev?.source;
      if (next === null || from === null || from === undefined) {
        return prev?.value ?? 1;
      }
      return nonZeroOr(Math.sign(next - from), prev!.value);
    },
  });
  /** The tooltip index; it stays on the last avatar while it fades out. */
  protected readonly tipAt = linkedSignal<number | null, number>({
    source: this.active,
    computation: (next, prev) => next ?? prev?.value ?? 0,
  });

  /** Changes only between avatars, so the tooltip appears with its name instead of swapping it in. */
  protected readonly tipKey = linkedSignal<number | null, number>({
    source: this.active,
    computation: (next, prev) =>
      next === null || prev?.source === null || prev?.source === undefined
        ? (prev?.value ?? 0)
        : next,
  });

  private readonly items = viewChildren<ElementRef<HTMLElement>>('item');
  private readonly tip = viewChild<ElementRef<HTMLElement>>('tip');
  private readonly motion = inject(RubyMotion);
  protected readonly activeItem = computed(() => {
    const i = this.active();
    return i === null ? null : (this.items()[i]?.nativeElement ?? null);
  });

  /** In the stack each face is cut around the next one with the shape engine, as the avatar group is. */
  /** Hovered or focused: the stack fans out. */
  private readonly open = computed(() => this.active() !== null);
  protected readonly biteKind = computed(() => (this.variant() === 'stack' ? ringBiteShape : ''));
  private readonly faces = viewChildren<unknown, ElementRef<HTMLElement>>('face', {
    read: ElementRef,
  });
  private readonly faceShapes = viewChildren('face', { read: RubyShape });
  private readonly animator = inject(RubyShapeAnimator);

  constructor() {
    // The faces move without resizing while the stack fans, so redraw their cuts every frame.
    let stop: (() => void) | null = null;
    afterRenderEffect(() => {
      if (this.variant() !== 'stack') {
        return;
      }
      this.open();
      untracked(() => {
        stop?.();
        const end =
          performance.now() +
          this.motion.ms(RUBY_DURATION.move + FAN_STAGGER * this.faceShapes().length) +
          60;
        stop = this.animator.drive(
          (now) => now < end,
          () => this.faceShapes(),
        );
      });
    });
    // The tooltip slides between avatars with a light blur; it appears in place without sliding.
    let shownAt: number | null = null;
    afterRenderEffect({
      write: () => {
        const at = this.active();
        const tip = this.tip()?.nativeElement;
        untracked(() => {
          if (!tip) {
            return;
          }
          if (at !== null && shownAt === null) {
            // The new position is in the DOM but not yet styled: snap to it with transitions off.
            tip.setAttribute('data-still', '');
            void tip.offsetWidth;
            tip.removeAttribute('data-still');
          } else if (at !== null && shownAt !== null && at !== shownAt) {
            motionBlur(
              tip,
              this.motion.ms(RUBY_DURATION.move),
              Math.min(1.6, Math.abs(at - shownAt) * 0.9),
              'x',
            );
          }
          shownAt = at;
        });
      },
    });
  }

  protected biteOf(i: number): HTMLElement | null {
    return this.variant() === 'stack' ? (this.faces().at(i + 1)?.nativeElement ?? null) : null;
  }

  /** The name for an item: a person's, or the `+N` chip's. */
  protected nameAt(i: number): string {
    return i === this.shown().length && Boolean(this.more())
      ? this.moreName()
      : (this.shown()[i]?.name ?? '');
  }

  protected hue(p: RubyRosterPerson, i: number): string {
    return p.hue ?? HUES[i % HUES.length];
  }

  protected initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');
  }

  protected leaveFocus(e: FocusEvent, zone: RubyHoverZone): void {
    const row = requireElement(e.currentTarget, HTMLElement);
    if (row.contains(relatedNode(e.relatedTarget))) {
      return;
    }
    if (this.hovered() === this.focused()) {
      zone.set(null);
    }
    this.focused.set(null);
  }
}
