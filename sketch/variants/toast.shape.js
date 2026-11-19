/* Toast outlines. */
(() => {
  /* A card with its top-left corner cut around the icon badge: an even gap (--g) around the badge,
     concave around it and curved shoulders (--f) where the cut meets the edges.
     Rects are measured on screen and divided by the live scale, so stacked toasts still fit. */
  Shape.kinds['badge-notch'] = (el, W, H, cs) => {
    const ic = el.querySelector(':scope > .ic');
    if (!ic) return Shape.kinds.rect(el, W, H, cs);
    const box = el.getBoundingClientRect(), b = ic.getBoundingClientRect();
    const k = box.width / W || 1;
    const g = parseFloat(cs.getPropertyValue('--g')) || 5;
    const f = parseFloat(cs.getPropertyValue('--f')) || 8;
    const x = (b.right - box.left) / k + g, y = (b.bottom - box.top) / k + g;
    const rBadge = Math.min(b.width, b.height) / k / 2;
    const [, tr, br, bl] = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius']
      .map((p) => Math.min(parseFloat(cs[p]) || 0, W / 2, H / 2));
    return {
      pts: [[x, 0], [W, 0], [W, H], [0, H], [0, y], [x, y]],
      radii: [f, tr, br, bl, f, rBadge + g],
    };
  };
})();
