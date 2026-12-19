import { Directive, ElementRef, inject, input } from '@angular/core';

import { enterOnView, RISE_IN } from './enter';

/**
 * Fades the host in while it rises, the first time it scrolls into view. At Instant nothing is
 * hidden.
 *
 *   <section rubyInView>…</section>
 */
@Directive({ selector: '[rubyInView]' })
export class RubyInView {
  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    enterOnView(
      host,
      () => [host],
      RISE_IN,
      () => 0,
    );
  }
}

/**
 * Fades the host's items in one after another, rising, the first time the host scrolls into
 * view. The items are the host's element children (the shape engine's SVGs are skipped), or the
 * elements matching `rubyStaggerTarget` inside the host when the items sit deeper.
 *
 *   <ul rubyStagger>@for (item of items; track item.id) { <li>…</li> }</ul>
 *   <div rubyStagger rubyStaggerTarget=".card">…</div>
 */
@Directive({ selector: '[rubyStagger]' })
export class RubyStagger {
  /** Delay between items in ms at the default speed. */
  readonly step = input(50, { alias: 'rubyStaggerStep' });
  /** A selector for the items, when they are not the host's direct children. */
  readonly target = input('', { alias: 'rubyStaggerTarget' });

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const items = () => {
      const selector = this.target();
      const found = selector !== '' ? [...host.querySelectorAll(selector)] : [...host.children];
      return found.filter((el): el is HTMLElement => el instanceof HTMLElement);
    };
    enterOnView(host, items, RISE_IN, this.step);
  }
}

export const RubyInViewImports = [RubyInView, RubyStagger] as const;
