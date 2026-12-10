import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { setupInteractions } from 'ng-primitives/interactions';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuCorner, cornerNotchShape } from './kinds';

/** Marks the corner action of a card: the card's corner is cut around it with an even gap. */
@Directive({ selector: '[ruCardAction]', host: { class: 'ru-card-action' } })
export class RuCardAction {
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
}

const NOTCH = {
  'top-left': cornerNotchShape('top-left'),
  'top-right': cornerNotchShape('top-right'),
  'bottom-right': cornerNotchShape('bottom-right'),
  'bottom-left': cornerNotchShape('bottom-left'),
} satisfies Record<RuCorner, unknown>;

function toCardLayer(value: unknown): -1 | 0 | 1 {
  const layer = numberAttribute(value, 1);
  return layer === 0 || layer === -1 ? layer : 1;
}

/**
 * A 20px-corner panel with header, body and footer slots: raised (+1), on the ground (0) or
 * recessed as a field (−1).
 *
 *   <ru-card>
 *     <div ruCardHeader>Usage</div>
 *     …body…
 *     <div ruCardFooter>…</div>
 *     <button ruCardAction …>+</button>     corner action: the card notches around it
 *   </ru-card>
 *
 *   <a ruCard interactive href="…">…</a>   clickable: hover tightens the shadow, press goes down
 *
 * `notch` picks the corner for the action (default top-right). `notchTarget` notches around an
 * element outside the card instead, e.g. a hub button shared by bento cards.
 *
 * CSS: `--card-pad` and `--card-gap` space the slots, `--card-action` is the room the header keeps
 * for a top corner action, `--notch-gap` and `--notch-shoulder` tune the cut. The inner
 * `.ru-card-surface` is a flex column; give it another layout from the caller when the content
 * needs one.
 */
@Component({
  selector: 'ru-card, [ruCard]',
  imports: [RuShape, RuLayer],
  template: `
    <div class="ru-card-surface" [ruShape]="kind()" [ruShapeTarget]="target()" [ruLayer]="layer()">
      <ng-content select="[ruCardHeader]" />
      <ng-content />
      <ng-content select="[ruCardFooter]" />
    </div>
    <ng-content select="[ruCardAction]" />
  `,
  host: {
    class: 'ru-card',
    '[class.ru-interactive]': 'interactive()',
    '[attr.data-notch]': 'target() ? notch() : null',
  },
  styleUrl: './card.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuCard {
  readonly layer = input<-1 | 0 | 1, unknown>(1, { transform: toCardLayer });
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly notch = input<RuCorner>('top-right');
  readonly notchTarget = input<HTMLElement | null>(null);

  private readonly action = contentChild(RuCardAction);
  protected readonly target = computed(() => this.notchTarget() ?? this.action()?.el ?? null);
  protected readonly kind = computed(() => NOTCH[this.notch()]);

  constructor() {
    setupInteractions({ hover: true, press: true, focusVisible: true, disabled: computed(() => !this.interactive()) });
  }
}
