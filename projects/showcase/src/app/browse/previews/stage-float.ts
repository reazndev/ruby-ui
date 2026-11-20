import { Directive, ElementRef, effect, inject, input } from '@angular/core';
import { injectContextMenuTriggerState } from 'ng-primitives/context-menu';
import { injectSubmenuTriggerState } from 'ng-primitives/menu';
import { injectPopoverTriggerState } from 'ng-primitives/popover';
import { injectPreviewCardTriggerState } from 'ng-primitives/preview-card';
import { previewStage } from '../preview';

/** The float a `scStageFloat` trigger opens. */
export type StageFloatKind = 'popover' | 'card' | 'context' | 'submenu';

interface FloatControl {
  setContainer(el: HTMLElement): void;
  show(): void;
  hide(): void;
}

/**
 * `scInStage` for the floats it does not cover: popover, hover card, context menu and submenu
 * triggers. The float opens inside the card's stage and the preview opens and closes it with
 * `show()` and `hide()`. The kind is named, because ng-primitives' state lookups walk up the tree:
 * a submenu row would otherwise also find the context menu that holds it.
 * `show(at)` opens a context menu at `at`, a point in the trigger as fractions of its size, the way
 * a right-click there would.
 */
@Directive({ selector: '[scStageFloat]', exportAs: 'scStageFloat' })
export class StageFloat {
  readonly kind = input.required<StageFloatKind>({ alias: 'scStageFloat' });

  private at: readonly [number, number] = [0.5, 0.5];
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly popover = injectPopoverTriggerState({ optional: true });
  private readonly card = injectPreviewCardTriggerState({ optional: true });
  private readonly context = injectContextMenuTriggerState({ optional: true });
  private readonly submenu = injectSubmenuTriggerState({ optional: true });

  constructor() {
    const stage = previewStage();
    effect(() => {
      const el = stage();
      if (el) this.control()?.setContainer(el);
    });
  }

  show(at: readonly [number, number] = [0.5, 0.5]): void {
    this.at = at;
    this.control()?.show();
  }

  hide(): void {
    this.control()?.hide();
  }

  private control(): FloatControl | null {
    switch (this.kind()) {
      case 'popover': {
        const s = this.popover?.();
        return s ? { setContainer: s.setContainer, show: () => void s.show(), hide: () => void s.hide() } : null;
      }
      case 'card':
        return this.card?.() ?? null;
      case 'submenu':
        return this.submenu?.() ?? null;
      case 'context': {
        const s = this.context?.();
        return s ? { setContainer: (el) => s.setContainer(el), show: () => this.rightClick(), hide: () => s.hide() } : null;
      }
    }
  }

  /** The context menu places itself at the pointer, which only a contextmenu event sets. */
  private rightClick(): void {
    const box = this.host.getBoundingClientRect();
    const [x, y] = this.at;
    const init = { bubbles: true, cancelable: true, clientX: box.left + box.width * x, clientY: box.top + box.height * y };
    this.host.dispatchEvent(new MouseEvent('contextmenu', init));
  }
}
