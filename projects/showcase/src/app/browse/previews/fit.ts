/**
 * Host styles for previews taller than a short card stage. On phones a card is three grid rows
 * instead of four, so its stage is about 150px tall; there the `.fit` element is drawn smaller
 * (CSS zoom keeps the layout and the shapes crisp instead of scaling a bitmap).
 */
export const FIT = `
  :host { position: absolute; inset: 0; container-type: size; display: grid; place-items: center; }
  @container (max-height: 190px) { .fit { zoom: 0.74; } }
`;
