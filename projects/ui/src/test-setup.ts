// jsdom has no layout engine or Web Animations timeline. Browser tests exercise both.
globalThis.ResizeObserver ??= class {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
};
Element.prototype.getAnimations ??= () => [];
