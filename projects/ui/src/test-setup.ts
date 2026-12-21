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
browser.DOMMatrixReadOnly ??= StillMatrix as unknown as typeof DOMMatrixReadOnly;
const element: Partial<Element> = Element.prototype;
element.getAnimations ??= () => [];
