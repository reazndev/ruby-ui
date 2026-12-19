export function fixtureHost(fixture: { readonly nativeElement: unknown }): HTMLElement {
  const host = fixture.nativeElement;
  if (!(host instanceof HTMLElement)) {
    throw new TypeError('Expected an HTML fixture host');
  }
  return host;
}
