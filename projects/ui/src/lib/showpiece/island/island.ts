import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  contentChildren,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { RU_BOUNCE, RU_DURATION, RuMotion, RuSpring } from '../../foundations/motion/motion';
import { RuShapeAnimator } from '../../foundations/shape/animator';
import { RuShape } from '../../foundations/shape/shape';
import { RuContentSwap } from '../../effects/content-swap';
import { islandShapes } from './island-kinds';

/**
 * - `ink`: a dark pill floating below the top edge, like a hardware island.
 * - `hang`: glued to the top edge; its top corners are concave shoulders, so it drips from it.
 * - `split`: a state can send a side bubble out of the island's end; they stay joined by a
 *   concave neck that pinches off.
 */
export type RuIslandVariant = keyof typeof islandShapes;

/** The content of the island in one state: `<ng-template ruIslandState="live">…</ng-template>`. */
@Directive({ selector: 'ng-template[ruIslandState]' })
export class RuIslandState {
  readonly name = input.required<string>({ alias: 'ruIslandState' });
  readonly template = inject(TemplateRef);
}

/** The side bubble's content in one state (`split` only): `<ng-template ruIslandSide="live">`. */
@Directive({ selector: 'ng-template[ruIslandSide]' })
export class RuIslandSide {
  readonly name = input.required<string>({ alias: 'ruIslandSide' });
  readonly template = inject(TemplateRef);
}

/** The side bubble holds once its gap reaches this share of the resting gap, then snaps. */
const SNAP_AT = 0.8;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * A pill at the top that morphs to show status. Each state is a template; switching `state`
 * springs the island's size on the bouncy curve (the corners follow, from pill to card, G2 all the
 * way) while the content cross-fades with a blur. It grows from its top centre. A state with no
 * template is the idle pill.
 *
 *   <ru-island [state]="state()">
 *     <ng-template ruIslandState="live">…timer and waveform…</ng-template>
 *     <ng-template ruIslandState="expanded">…card…</ng-template>
 *   </ru-island>
 *
 * CSS: `--island-w`/`--island-h` (idle size), `--island-pad`, `--island-r` (card corners),
 * `--island-gap` (side bubble gap).
 */
@Component({
  selector: 'ru-island',
  imports: [RuShape, RuContentSwap, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-island', '[attr.data-variant]': 'variant()', '[attr.data-state]': 'state()' },
  template: `
    <div class="ru-island-shell" [ruShape]="kind()" [ruShapeTargets]="targets()">
      <div #main class="ru-island-main">
        <ru-content-swap class="ru-island-content" [key]="state()" [direction]="0">
          @if (content(); as t) {
            <ng-container [ngTemplateOutlet]="t" />
          }
        </ru-content-swap>
      </div>
      @if (variant() === 'split') {
        <div #bubble class="ru-island-bubble" aria-hidden="true">
          @if (side(); as t) {
            <ng-container [ngTemplateOutlet]="t" />
          }
        </div>
      }
    </div>
  `,
  styleUrl: './island.scss',
})
export class RuIsland {
  readonly state = input('idle');
  readonly variant = input<RuIslandVariant>('ink');

  private readonly states = contentChildren(RuIslandState);
  private readonly sides = contentChildren(RuIslandSide);
  protected readonly content = computed(() => this.states().find((s) => s.name() === this.state())?.template ?? null);
  protected readonly side = computed(() => this.sides().find((s) => s.name() === this.state())?.template ?? null);
  protected readonly kind = computed(() => islandShapes[this.variant()]);

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly bubble = viewChild<ElementRef<HTMLElement>>('bubble');
  private readonly shape = viewChild.required(RuShape);
  protected readonly targets = computed(() => [this.main(), this.bubble()].filter((t) => !!t));

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private readonly animator = inject(RuShapeAnimator);
  private readonly width = new RuSpring(0, RU_BOUNCE.bouncy);
  private readonly height = new RuSpring(0, RU_BOUNCE.bouncy);
  /** How far the side bubble is out: 0 tucked under the island's end, 1 apart. */
  private readonly out = new RuSpring(0, RU_BOUNCE.bouncy);
  private running = false;
  private placed = false;

  constructor() {
    // After the new state's content is in the page, spring to its size.
    afterRenderEffect({
      write: () => {
        this.content();
        this.side();
        this.variant();
        untracked(() => this.retarget());
      },
    });
  }

  private retarget(): void {
    const cs = getComputedStyle(this.host);
    const len = (name: string, fallback: number) => parseFloat(cs.getPropertyValue(name)) || fallback;
    const pad = len('--island-pad', 8);
    const body = this.main().nativeElement.querySelector<HTMLElement>('.ru-swap-body');
    const w = body?.offsetWidth ?? 0;
    const h = body?.offsetHeight ?? 0;
    const now = performance.now();
    // The first layout lands at once; later changes spring.
    const duration = this.placed ? this.motion.ms(RU_DURATION.morph) : 0;
    this.placed = true;
    this.width.to(Math.max(len('--island-w', 120), w ? w + pad * 2 : 0), duration, now);
    this.height.to(Math.max(len('--island-h', 36), h ? h + pad * 2 : 0), duration, now);
    this.out.to(this.side() ? 1 : 0, duration, now);
    if (this.running) return;
    // drive() runs the first step at once, so the flag is set before it can finish.
    this.running = true;
    this.animator.drive(
      (t) => {
        this.frame(t, len('--island-r', 26), len('--island-gap', 8));
        this.running = ![this.width, this.height, this.out].every((s) => s.settled(t));
        return this.running;
      },
      () => [this.shape()],
    );
  }

  /** Writes the island's size and the bubble's place for one frame; the shape redraws after. */
  private frame(now: number, cardRadius: number, gap: number): void {
    const W = Math.max(0, this.width.at(now));
    const H = Math.max(0, this.height.at(now));
    const main = this.main().nativeElement.style;
    main.width = `${W}px`;
    main.height = `${H}px`;
    main.borderRadius = `${Math.min(H / 2, cardRadius)}px`;
    const bubble = this.bubble()?.nativeElement;
    if (!bubble) return;
    // The bubble is the island's own height while it is a pill, so it reads as a piece of it.
    const d = Math.min(H, this.height.target, 52);
    const out = this.out.at(now);
    const apart = (d + gap) * out - d;
    bubble.style.width = bubble.style.height = `${d}px`;
    bubble.style.marginLeft = `${apart}px`;
    bubble.toggleAttribute('data-on', this.out.target === 1 && out > 0.85);
    const hold = 1 - clamp01(apart / (gap * SNAP_AT));
    this.shape().setVars({ '--neck': d * hold, '--neck-radius': Math.max(1, apart / 2) });
  }
}
