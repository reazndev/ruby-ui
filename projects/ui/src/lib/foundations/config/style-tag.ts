/**
 * Writes `css` into the `<style>` element with this `id` at the end of `<head>`, after the bundled
 * stylesheets, so its rules win at equal specificity. An element the server already rendered is
 * reused, so hydration never duplicates it; with a nonce given it takes the current one first, since
 * a prerendered or cached page carries the nonce of another response. A new element gets the nonce
 * before it joins the page, and empty CSS creates none. Uses only DOM methods the server DOM has.
 */
export function upsertManagedStyle(
  doc: Document,
  id: string,
  css: string,
  nonce: string | null,
): void {
  const existing = doc.getElementById(id);
  if (!existing && css === '') {
    return;
  }
  if (existing && nonce !== null && nonce !== '') {
    existing.setAttribute('nonce', nonce);
  }
  (existing ?? createStyle(doc, id, nonce)).textContent = css;
}

function createStyle(doc: Document, id: string, nonce: string | null): HTMLElement {
  const style = doc.createElement('style');
  style.setAttribute('id', id);
  if (nonce !== null && nonce !== '') {
    style.setAttribute('nonce', nonce);
  }
  doc.head.appendChild(style);
  return style;
}
