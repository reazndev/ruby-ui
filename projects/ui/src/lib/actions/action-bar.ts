import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, inject, signal } from '@angular/core';
import { NgpToolbar } from 'ng-primitives/toolbar';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { RuShape } from '../foundations/shape';
import { RuContentSwap } from '../effects';
import { RU_BAR_FOCUS_RING, injectBarHotItem } from './toolbar';

interface TipText {
  label: string;
  keys: string;
}

const center = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2;

/**
 * A −1 tray of actions with arrow-key focus and one tooltip that slides to the hot item and swaps
 * its label in the direction of travel. Items are any controls marked `ruToolbarItem`; the label comes from `aria-label` and the key
 * hint from `aria-keyshortcuts`, so the accessible name and the tooltip never drift apart.
 *
 *   <ru-action-bar aria-label="Message">
 *     <button ruButton ruToolbarItem [icon]="ruUndo2">Reply</button>
 *     <button ruIconButton ruToolbarItem [icon]="ruArchive" aria-label="Archive" aria-keyshortcuts="E"></button>
 *   </ru-action-bar>
 */
@Component({
  selector: 'ru-action-bar',
  imports: [RuShape, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpToolbar, RuShape],
  providers: [RU_BAR_FOCUS_RING],
  host: {
    class: 'ru-toolbar ru-action-bar',
    'data-surface': 'well',
    'data-layer': '-1',
  },
  template: `
    <ng-content />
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
  `,
  styleUrls: ['./button.scss', './toolbar.scss', './action-bar.scss'],
})
export class RuActionBar {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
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
