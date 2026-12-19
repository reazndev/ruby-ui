// jsdom has no layout engine or Web Animations timeline. Browser tests exercise both.
const browser: Partial<typeof globalThis> = globalThis;
browser.ResizeObserver ??= class {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
};
const element: Partial<Element> = Element.prototype;
element.getAnimations ??= () => [];
