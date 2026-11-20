import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  OnChanges,
  SimpleChanges,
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
import { RU_BOUNCE, RU_DURATION, RU_EASE, RuMotion, RuSpring } from '../../foundations/motion/motion';
import { RuShapeAnimator } from '../../foundations/shape/animator';
import { RuShape } from '../../foundations/shape/shape';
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
  imports: [RuShape, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-island', '[attr.data-state]': 'state()' },
  template: `
    <div class="ru-island-shell" [ruShape]="kind" [ruShapeTargets]="targets()">
      <div #main class="ru-island-main">
        <div #body class="ru-island-body">
          @if (content(); as t) {
            <ng-container [ngTemplateOutlet]="t" />
          }
        </div>
      </div>
    </div>
  `,
  styleUrl: './island.scss',
})
export class RuIsland implements OnChanges {
  readonly state = input('idle');

  private readonly states = contentChildren(RuIslandState);
  protected readonly content = computed(() => this.states().find((s) => s.name() === this.state())?.template ?? null);
  protected readonly kind = islandShape;

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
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

  /** Clones the outgoing content before Angular replaces it, keeping it centred as the shell morphs. */
  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['state'] || changes['state'].firstChange || this.motion.instant()) return;
    const main = this.main().nativeElement;
    const body = this.body().nativeElement;
    main.querySelectorAll('.ru-island-ghost').forEach((g) => g.remove());
    if (!body.childElementCount && !body.textContent?.trim()) return;
    const ghost = body.cloneNode(true) as HTMLElement;
    ghost.classList.add('ru-island-ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    main.append(ghost);
    ghost
      .animate(
        [
          { opacity: 1, filter: 'blur(0)' },
          { opacity: 0, filter: 'blur(4px)' },
        ],
        { duration: this.motion.ms(RU_DURATION.enter) * 0.6, easing: RU_EASE.out, fill: 'forwards' },
      )
      .finished.then(
        () => ghost.remove(),
        () => ghost.remove(),
      );
  }

  private retarget(): void {
    const cs = getComputedStyle(this.host);
    const len = (name: string, fallback: number) => parseFloat(cs.getPropertyValue(name)) || fallback;
    const pad = len('--island-pad', 8);
    const body = this.body().nativeElement;
    const w = body.offsetWidth;
    const h = body.offsetHeight;
    const now = performance.now();
    // The first layout lands at once; later changes spring.
    const animate = this.placed && !this.motion.instant();
    const duration = this.placed ? this.motion.ms(RU_DURATION.morph) : 0;
    this.placed = true;
    if (animate) {
      body.getAnimations().forEach((a) => a.cancel());
      if (w || h) {
        body.animate(
          [
            { opacity: 0, filter: 'blur(4px)', scale: '0.94' },
            { opacity: 1, filter: 'blur(0)', scale: '1' },
          ],
          { duration: this.motion.ms(RU_DURATION.enter), easing: RU_EASE.out },
        );
      }
    }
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
