export function relatedNode(target: EventTarget | null): Node | null {
  return target instanceof Node ? target : null;
}

export function requireElement<T extends Element>(
  target: unknown,
  kind: { new (): T; readonly name: string },
): T {
  if (target instanceof kind) {
    return target;
  }
  throw new TypeError(`Expected a DOM ${kind.name}`);
}
