import { afterEach } from 'vitest';

// jsdom has no layout engine or Web Animations timeline. Browser tests exercise both.
const browser: Partial<typeof globalThis> = globalThis;
browser.ResizeObserver ??= class {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
};
class StillMatrix {
  readonly m41 = 0;
  readonly m42 = 0;
}
if (!browser.DOMMatrixReadOnly) {
  Reflect.set(globalThis, 'DOMMatrixReadOnly', StillMatrix);
}
const element: Partial<Element> = Element.prototype;
element.getAnimations ??= () => [];

// RubyMotion.setSpeed stores its pick and writes data-speed. Spec files share one window, so a speed
// left behind would change how the next file's animations run.
afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});
