import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  ElementRef,
  inject,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { setupInteractions } from 'ng-primitives/interactions';

import { cornerNotchShape, type RubyCorner } from './kinds';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';

/** Marks the corner action of a card: the card's corner is cut around it with an even gap. */
@Directive({ selector: '[rubyCardAction]', host: { class: 'ruby-card-action' } })
export class RubyCardAction {
  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
}

const NOTCH = {
  'top-left': cornerNotchShape('top-left'),
  'top-right': cornerNotchShape('top-right'),
  'bottom-right': cornerNotchShape('bottom-right'),
  'bottom-left': cornerNotchShape('bottom-left'),
} satisfies Record<RubyCorner, unknown>;

function toCardLayer(value: unknown): -1 | 0 {
  return numberAttribute(value, -1) === 0 ? 0 : -1;
}

/**
 * A 20px-corner panel with header, body and footer slots: recessed (−1, the default) or flat on
 * the ground (0). Wells inside a card sit one step deeper on their own.
 *
 *   <ruby-card>
 *     <div rubyCardHeader>Usage</div>
 *     …body…
 *     <div rubyCardFooter>…</div>
 *     <button rubyCardAction …>+</button>     corner action: the card notches around it
 *   </ruby-card>
 *
 *   <a rubyCard interactive href="…">…</a>   clickable: hover tightens the shadow, press pushes in
 *
 * `notch` picks the corner for the action (default top-right). `notchTarget` notches around an
 * element outside the card instead, e.g. a hub button shared by bento cards.
 *
 * CSS: `--ruby-card-padding` and `--ruby-card-gap` space the slots, `--card-action` is the room the header keeps
 * for a top corner action, `--notch-gap` and `--notch-shoulder` tune the cut. The inner
 * `.ruby-card-surface` is a flex column; give it another layout from the caller when the content
 * needs one.
 */
@Component({
  selector: 'ruby-card, [rubyCard]',
  imports: [RubyShape, RubyLayer],
  template: `
    <div
      class="ruby-card-surface"
      [rubyShape]="kind()"
      [rubyShapeTarget]="target()"
      [rubyLayer]="layer()"
    >
      <ng-content select="[rubyCardHeader]" />
      <ng-content />
      <ng-content select="[rubyCardFooter]" />
    </div>
    <ng-content select="[rubyCardAction]" />
  `,
  host: {
    class: 'ruby-card',
    '[class.ruby-interactive]': 'interactive()',
    '[attr.data-notch]': 'target() ? notch() : null',
  },
  styleUrl: './card.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyCard {
  readonly layer = input<-1 | 0, unknown>(-1, { transform: toCardLayer });
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly notch = input<RubyCorner>('top-right');
  readonly notchTarget = input<HTMLElement | null>(null);

  private readonly action = contentChild(RubyCardAction, { descendants: false });
  protected readonly target = computed(() => this.notchTarget() ?? this.action()?.el ?? null);
  protected readonly kind = computed(() => NOTCH[this.notch()]);

  constructor() {
    setupInteractions({
      hover: true,
      press: true,
      focusVisible: true,
      disabled: computed(() => !this.interactive()),
    });
  }
}

export const RubyCardImports = [RubyCard, RubyCardAction] as const;
