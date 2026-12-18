/**
 * Writes `css` into the `<style>` element with this `id` at the end of `<head>`, after the bundled
 * stylesheets, so its rules win at equal specificity. An element the server already rendered is
 * reused, keeping its nonce, so hydration never duplicates it. A new element gets the CSP nonce
 * before it joins the page. Uses only DOM methods the server DOM has.
 */
export function upsertManagedStyle(doc: Document, id: string, css: string, nonce: string | null): void {
  const style = doc.getElementById(id) ?? createStyle(doc, id, nonce);
  style.textContent = css;
}

function createStyle(doc: Document, id: string, nonce: string | null): HTMLElement {
  const style = doc.createElement('style');
  style.setAttribute('id', id);
  if (nonce) style.setAttribute('nonce', nonce);
  doc.head.appendChild(style);
  return style;
}
