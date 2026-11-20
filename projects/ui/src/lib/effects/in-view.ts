import { Directive, ElementRef, inject, input } from '@angular/core';
import { RISE_IN, enterOnView } from './enter';

/**
 * Fades the host in while it rises, the first time it scrolls into view. At Instant nothing is
 * hidden.
 *
 *   <section ruInView>…</section>
 */
@Directive({ selector: '[ruInView]' })
export class RuInView {
  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    enterOnView(host, () => [host], RISE_IN, () => 0);
  }
}

/**
 * Fades the host's items in one after another, rising, the first time the host scrolls into
 * view. The items are the host's element children (the shape engine's SVGs are skipped), or the
 * elements matching `ruStaggerTarget` inside the host when the items sit deeper.
 *
 *   <ul ruStagger>@for (item of items; track item.id) { <li>…</li> }</ul>
 *   <div ruStagger ruStaggerTarget=".card">…</div>
 */
@Directive({ selector: '[ruStagger]' })
export class RuStagger {
  /** Delay between items in ms at the default speed. */
  readonly step = input(50, { alias: 'ruStaggerStep' });
  /** A selector for the items, when they are not the host's direct children. */
  readonly target = input('', { alias: 'ruStaggerTarget' });

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const items = () => {
      const selector = this.target();
      const found = selector ? [...host.querySelectorAll(selector)] : [...host.children];
      return found.filter((el): el is HTMLElement => el instanceof HTMLElement);
    };
    enterOnView(host, items, RISE_IN, this.step);
  }
}
