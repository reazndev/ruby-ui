import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/** For controls with a fixed round face. Keep the host free for touch targets and focus. */
@Directive({ selector: '[rubyControlShape]', host: { 'data-shape': '' } })
export class RubyControlShape {
  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const layers = ['ruby-shape ruby-css-face', 'ruby-shape-ring ruby-css-ring'].map((name) => {
        const layer = host.ownerDocument.createElement('span');
        layer.className = name;
        layer.setAttribute('aria-hidden', 'true');
        return layer;
      });
      host.prepend(...layers);
      host.setAttribute('data-shaped', '');
      destroy.onDestroy(() => {
        layers.forEach((layer) => layer.remove());
        host.removeAttribute('data-shaped');
      });
    });
  }
}
