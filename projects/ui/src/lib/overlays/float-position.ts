import { DestroyRef, inject } from '@angular/core';
import { type NgpMiddleware } from 'ng-primitives/portal';
import { uniqueId } from 'ng-primitives/utils';

// A tooltip and a popover can share a trigger. Keep its original names until
// the last overlay closes, including names supplied by the app's stylesheet.
const anchors = new WeakMap<HTMLElement, { name: string; previous: string; users: number }>();

function attachAnchor(element: HTMLElement): string {
  const shared = anchors.get(element);
  if (shared) {
    shared.users++;
    return shared.name;
  }
  const name = uniqueId('--ruby-float');
  const existing = getComputedStyle(element).anchorName;
  anchors.set(element, { name, previous: element.style.anchorName, users: 1 });
  element.style.setProperty('anchor-name', existing === 'none' ? name : `${existing}, ${name}`);
  return name;
}

// Floating UI chooses the placement. A browser can scroll a panel before the
// next scroll event, so let it carry the float along by the same distance.
export function floatPosition(): NgpMiddleware {
  const destroy = inject(DestroyRef);
  let anchor: HTMLElement | undefined;

  function release(): void {
    if (!anchor) {
      return;
    }
    const shared = anchors.get(anchor);
    if (shared && --shared.users === 0) {
      anchor.style.anchorName = shared.previous;
      anchors.delete(anchor);
    }
    anchor = undefined;
  }
  destroy.onDestroy(release);

  return {
    name: 'rubyFloatPosition',
    fn({ elements: { reference, floating }, rects, x, y }) {
      if (destroy.destroyed) {
        return {};
      }
      const { style } = floating;
      if (reference !== anchor) {
        release();
        if (
          reference instanceof HTMLElement &&
          'anchorName' in reference.style &&
          CSS.supports('top', 'anchor(center)') &&
          reference.getRootNode() === floating.getRootNode() &&
          (reference.compareDocumentPosition(floating) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
        ) {
          anchor = reference;
        }
        floating.toggleAttribute('data-ruby-anchored', !!anchor);
        style.positionAnchor = anchor ? attachAnchor(anchor) : '';
      }
      if (anchor) {
        // The trigger scales about its centre on press. Its edges move, but its centre stays put.
        const box = rects.reference;
        style.setProperty('--ruby-anchor-x', `${x - box.x - box.width / 2}px`);
        style.setProperty('--ruby-anchor-y', `${y - box.y - box.height / 2}px`);
      } else {
        // Virtual references and older browsers still need the coordinates before Angular renders.
        style.left = `${x}px`;
        style.top = `${y}px`;
      }
      return {};
    },
  };
}
