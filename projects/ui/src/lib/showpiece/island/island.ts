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
import { islandShape } from './island-kinds';

/** The content of the island in one state: `<ng-template ruIslandState="live">…</ng-template>`. */
@Directive({ selector: 'ng-template[ruIslandState]' })
export class RuIslandState {
  readonly name = input.required<string>({ alias: 'ruIslandState' });
  readonly template = inject(TemplateRef);
}

/**
 * A pill hanging from the top edge that morphs to show status. Its top corners are concave
 * shoulders that flare into the edge above, so it drips from it. Each state is a template;
 * switching `state` springs the island's size on the bouncy curve (the corners follow, from pill
 * to card, G2 all the way) while the content cross-fades with a blur. It grows from its top
 * centre. A state with no template is the idle pill. Place it at the top edge of its container.
 *
 *   <ru-island [state]="state()">
 *     <ng-template ruIslandState="live">…timer and waveform…</ng-template>
 *     <ng-template ruIslandState="expanded">…card…</ng-template>
 *   </ru-island>
 *
 * CSS: `--island-w`/`--island-h` (idle size), `--island-pad`, `--island-r` (card corners),
 * `--hang` (shoulder size).
 */
@Component({
  selector: 'ru-island',
  imports: [RuShape, RuContentSwap, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-island', '[attr.data-state]': 'state()' },
  template: `
    <div class="ru-island-shell" [ruShape]="kind" [ruShapeTargets]="targets()">
      <div #main class="ru-island-main">
        <ru-content-swap class="ru-island-content" [key]="state()" [direction]="0">
          @if (content(); as t) {
            <ng-container [ngTemplateOutlet]="t" />
          }
        </ru-content-swap>
      </div>
    </div>
  `,
  styleUrl: './island.scss',
})
export class RuIsland {
  readonly state = input('idle');

  private readonly states = contentChildren(RuIslandState);
  protected readonly content = computed(() => this.states().find((s) => s.name() === this.state())?.template ?? null);
  protected readonly kind = islandShape;

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly shape = viewChild.required(RuShape);
  protected readonly targets = computed(() => [this.main()]);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private readonly animator = inject(RuShapeAnimator);
  private readonly width = new RuSpring(0, RU_BOUNCE.bouncy);
  private readonly height = new RuSpring(0, RU_BOUNCE.bouncy);
  private running = false;
  private placed = false;

  constructor() {
    // After the new state's content is in the page, spring to its size.
    afterRenderEffect({
      write: () => {
        this.content();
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
    if (this.running) return;
    // drive() runs the first step at once, so the flag is set before it can finish.
    this.running = true;
    this.animator.drive(
      (t) => {
        this.frame(t, len('--island-r', 26));
        this.running = !this.width.settled(t) || !this.height.settled(t);
        return this.running;
      },
      () => [this.shape()],
    );
  }

  /** Writes the island's size for one frame; the shape redraws after. */
  private frame(now: number, cardRadius: number): void {
    const W = Math.max(0, this.width.at(now));
    const H = Math.max(0, this.height.at(now));
    const main = this.main().nativeElement.style;
    main.width = `${W}px`;
    main.height = `${H}px`;
    main.borderRadius = `${Math.min(H / 2, cardRadius)}px`;
  }
}
