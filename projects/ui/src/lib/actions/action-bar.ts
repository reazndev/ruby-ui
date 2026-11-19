import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, inject, input, signal } from '@angular/core';
import { NgpToolbar } from 'ng-primitives/toolbar';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { RuIndicator } from '../foundations/indicator';
import { RuShape } from '../foundations/shape';
import { RuContentSwap } from '../effects';
import { injectBarHotItem } from './toolbar';

/**
 * How the bar names the hot item:
 * - `tip`: one tooltip above the bar slides between items and swaps its label (the sketch).
 * - `pill`: a raised pill slides under the hot item; no tooltip.
 * - `label`: the hot icon button widens to show its label inline.
 */
export type RuActionBarMode = 'tip' | 'pill' | 'label';

interface TipText {
  label: string;
  keys: string;
}

const center = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2;

/**
 * A −2 tray of actions with arrow-key focus and one shared label for the hot item.
 * Items are any controls marked `ruToolbarItem`; the label comes from `aria-label` and the key
 * hint from `aria-keyshortcuts`, so the accessible name and the tooltip never drift apart.
 *
 *   <ru-action-bar aria-label="Message">
 *     <button ruButton ruToolbarItem [icon]="ruUndo2">Reply</button>
 *     <button ruIconButton ruToolbarItem [icon]="ruArchive" aria-label="Archive" aria-keyshortcuts="E"></button>
 *   </ru-action-bar>
 */
@Component({
  selector: 'ru-action-bar',
  imports: [RuShape, RuContentSwap, RuIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpToolbar, RuShape],
  host: {
    class: 'ru-toolbar ru-action-bar',
    'data-surface': 'well',
    'data-layer': '-2',
    '[attr.data-mode]': 'mode()',
  },
  template: `
    @if (mode() === 'pill') {
      <span class="ru-action-pill" ruShape data-layer="1" data-paint="control" [ruIndicator]="hot()"></span>
    }
    <ng-content />
    @if (mode() === 'tip') {
      <span class="ru-action-tip" ruShape aria-hidden="true" [class.on]="tipOn()" [class.jump]="!dir()" [style.--x.px]="x()">
        <ru-content-swap [key]="tip().label" [direction]="dir()">
          <span class="ru-action-tip-body">
            {{ tip().label }}
            @if (tip().keys) {
              <kbd>{{ tip().keys }}</kbd>
            }
          </span>
        </ru-content-swap>
      </span>
    }
  `,
  styleUrls: ['./button.scss', './toolbar.scss', './action-bar.scss'],
})
export class RuActionBar {
  readonly mode = input<RuActionBarMode>('tip');

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  protected readonly hot = signal<HTMLElement | null>(null);
  /** The tip keeps its last text while it fades out. */
  protected readonly tip = signal<TipText>({ label: '', keys: '' });
  protected readonly tipOn = signal(false);
  protected readonly x = signal(0);
  /** Travel direction of the tip: -1, 1, or 0 when it appears in place. */
  protected readonly dir = signal(0);

  constructor() {
    injectBarHotItem((el) => this.onHot(el));
  }

  private onHot(el: HTMLElement | null): void {
    this.hot.set(el);
    const label = el?.getAttribute('aria-label') ?? '';
    if (!el || !label) {
      this.tipOn.set(false);
      return;
    }
    const x = center(el);
    const sliding = this.tipOn();
    this.dir.set(sliding ? Math.sign(x - this.x()) : 0);
    if (sliding) {
      const tip = this.host.querySelector<HTMLElement>('.ru-action-tip');
      if (tip) motionBlur(tip, this.motion.ms(RU_DURATION.move), Math.min(1.8, Math.abs(x - this.x()) / 40));
    }
    this.x.set(x);
    this.tip.set({ label, keys: el.getAttribute('aria-keyshortcuts') ?? '' });
    this.tipOn.set(true);
  }
}
