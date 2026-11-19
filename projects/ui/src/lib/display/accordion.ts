import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  afterRenderEffect,
  inject,
  input,
  untracked,
} from '@angular/core';
import {
  NgpAccordion,
  NgpAccordionContent,
  NgpAccordionItem,
  NgpAccordionTrigger,
  injectAccordionState,
} from 'ng-primitives/accordion';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RuShape } from '../foundations/shape/shape';
import { RU_ANIMATE_HEIGHT_DEFAULT, RuAnimateHeight } from '../effects/animate-height';
import { RuIcon } from '../icons/icon';
import { ruChevronDown } from '../icons/icons';
import { RU_DISCLOSURE_STYLES } from './collapsible';

/**
 * - `tray`: rows lie flat in a −2 well and the open one rises to a +1 card inside it.
 * - `card`: one raised card with hairlines between rows.
 */
export type RuAccordionVariant = 'tray' | 'card';

/**
 * A stack of collapsibles where one (`type="single"`) or several (`type="multiple"`) are open.
 * Keyboard and ARIA come from the ng-primitives accordion. Rows take any trigger content.
 * For the split stack (the open item breaks away, closed runs fuse) use `ru-split-accordion`.
 *
 *   <ru-accordion variant="card" [(value)]="open" collapsible>
 *     <ru-accordion-item value="a">
 *       <button ruAccordionTrigger>Shipping</button>
 *       <ru-accordion-content>Ships in two days.</ru-accordion-content>
 *     </ru-accordion-item>
 *   </ru-accordion>
 */
@Component({
  selector: 'ru-accordion',
  template: '<ng-content />',
  hostDirectives: [
    {
      directive: NgpAccordion,
      inputs: [
        'ngpAccordionType: type',
        'ngpAccordionCollapsible: collapsible',
        'ngpAccordionValue: value',
        'ngpAccordionDisabled: disabled',
      ],
      outputs: ['ngpAccordionValueChange: valueChange'],
    },
    RuShape,
  ],
  host: {
    class: 'ru-accordion',
    '[attr.data-variant]': 'variant()',
    '[attr.data-layer]': 'variant() === "tray" ? -2 : variant() === "card" ? 1 : null',
  },
  styleUrl: './accordion.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuAccordion {
  readonly variant = input<RuAccordionVariant>('card');
}

/** One item: a trigger and its content. Inputs: `value`, `disabled`. */
@Component({
  selector: 'ru-accordion-item',
  template: '<ng-content />',
  hostDirectives: [
    { directive: NgpAccordionItem, inputs: ['ngpAccordionItemValue: value', 'ngpAccordionItemDisabled: disabled'] },
    RuShape,
  ],
  host: { class: 'ru-accordion-item', '[attr.data-layer]': 'layer()' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuAccordionItem {
  private readonly accordion = inject(RuAccordion);
  private readonly item = inject(NgpAccordionItem);
  private readonly shape = inject(RuShape);
  private readonly motion = inject(RuMotion);
  private frame = 0;

  protected layer(): number | null {
    return this.accordion.variant() === 'tray' && this.item.open() ? 1 : null;
  }

  constructor() {
    const state = injectAccordionState();
    // In the tray the open row's card changes size and margins without a resize, so redraw each
    // frame while it moves.
    afterRenderEffect(() => {
      state().value();
      untracked(() => this.follow());
    });
  }

  private follow(): void {
    cancelAnimationFrame(this.frame);
    const end = performance.now() + this.motion.ms(RU_DURATION.morph) + 60;
    const tick = () => {
      this.shape.redraw();
      if (performance.now() < end) this.frame = requestAnimationFrame(tick);
    };
    tick();
  }
}

/** The row button. A leading `[ruLead]` icon is optional; the chevron is built in. */
@Component({
  selector: 'button[ruAccordionTrigger]',
  imports: [RuIcon],
  template: `
    <ng-content select="[ruLead]" />
    <span class="ru-accordion-title"><ng-content /></span>
    <ru-icon class="ru-chevron" [icon]="chevron" />
  `,
  hostDirectives: [NgpAccordionTrigger],
  host: { class: 'ru-accordion-trigger' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuAccordionTrigger {
  protected readonly chevron = ruChevronDown;
}

/**
 * The body. `motion`: `bounce` (default), `ease`, `spring` or
 * `fade` (see `ruAnimateHeight`).
 */
@Component({
  selector: 'ru-accordion-content',
  template: '<div class="ru-disclosure-inner"><div class="ru-accordion-body"><ng-content /></div></div>',
  hostDirectives: [NgpAccordionContent, { directive: RuAnimateHeight, inputs: ['ruAnimateHeight: motion'] }],
  host: { class: 'ru-disclosure-content ru-accordion-content' },
  providers: [{ provide: RU_ANIMATE_HEIGHT_DEFAULT, useValue: 'bounce' }],
  styles: RU_DISCLOSURE_STYLES,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuAccordionContent {}

export const RU_ACCORDION = [RuAccordion, RuAccordionItem, RuAccordionTrigger, RuAccordionContent] as const;
