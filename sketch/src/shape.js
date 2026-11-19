/* Shape engine: one path function draws every surface, so G1/G2 corners and inverted corners
   look the same on all components and in all browsers.

   A shape is an outline of straight edges with a radius on each corner. Corners that turn the
   other way (notches, tab joins) are concave and get the same curve, mirrored. Corner smoothing
   follows Figma's algorithm (as in the MIT-licensed figma-squircle): 0 = G1 circular arc,
   ~0.6 = Apple-like G2, 1 = full squircle.

   Each shaped element gets an SVG layer behind its content. The SVG only holds geometry; all
   paint comes from CSS custom properties on the element (--s-top, --s-bot, --s-ring, --s-hl,
   --s-shade, --s-inset, --s-drop), so states and themes stay in CSS.

   Inputs read from computed style:
     border-*-radius  the radius of each outer corner (so existing radius rules keep working)
     --smooth         corner smoothing, 0..1
     --s-kind         geometry: rect (default), notch, tabs, or a kind registered by a variant
*/
const Shape = (() => {
  const SELECTOR = [
    '.btn', '.ibtn', '.mi', '.tray', '.seg', '.seg-thumb', '.switch', '.field', '.notch-card',
    '.tabs-wrap', '.menu', '.toast', '.tip', '.stage', '.chip', '.letter', '.lt', '.strip7 > div',
    '.v-tile', '.b-preview', '.brand-chip', '.layers-big',
  ].join(', ');
  const RADII = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'];
  const rad = (deg) => deg * Math.PI / 180;
  const fx = (n) => Math.round(n * 100) / 100;
  let uid = 0;

  /* Resolve a length variable that may hold min()/calc() by measuring it. */
  const probe = document.createElement('i');
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;height:0';
  function lengthVar(el, name, fallback) {
    probe.style.width = `var(${name}, ${fallback}px)`;
    el.append(probe);
    const v = probe.offsetWidth;
    probe.remove();
    return v;
  }

  const radiiOf = (cs, W, H) => RADII.map((k) => {
    const v = cs[k].split(' ')[0];
    return v.endsWith('%') ? parseFloat(v) / 100 * Math.min(W, H) : parseFloat(v) || 0;
  });

  /* Geometry kinds return { pts: [[x, y], …] clockwise, radii: [r, …] } or null to hide the shape. */
  const kinds = {
    rect: (el, W, H, cs) => ({ pts: [[0, 0], [W, 0], [W, H], [0, H]], radii: radiiOf(cs, W, H) }),

    /* A card with its top-right corner cut around the corner button, with an even gap. */
    notch: (el, W, H, cs) => {
      const btn = el.closest('.notch-host')?.querySelector('.notch-btn');
      if (!btn || cs.getPropertyValue('--notch').trim() === '0') return kinds.rect(el, W, H, cs);
      const gap = parseFloat(cs.getPropertyValue('--notch-gap')) || 6;
      const [tl, , br, bl] = radiiOf(cs, W, H);
      const left = btn.offsetLeft - el.offsetLeft;
      const bottom = btn.offsetTop + btn.offsetHeight - el.offsetTop;
      const nw = Math.min(W - left + gap, W * .6), nh = Math.min(bottom + gap, H * .6);
      const rBtn = Math.min(parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 0, btn.offsetWidth / 2, btn.offsetHeight / 2);
      const rv = Math.min(10, tl);
      return {
        pts: [[0, 0], [W - nw, 0], [W - nw, nh], [W, nh], [W, H], [0, H]],
        radii: [tl, rv, rBtn + gap, rv, br, bl],
      };
    },

    /* The tab panel joined to the active tab; the joins are concave corners. */
    tabs: (el, W, H, cs) => {
      const panel = el.querySelector('.tabpanel');
      const tab = el.querySelector('.tab[aria-selected="true"]');
      const [tl, tr, br, bl] = radiiOf(cs, W, H);
      if (!panel || !tab) return kinds.rect(el, W, H, cs);
      const box = el.getBoundingClientRect(), t = tab.getBoundingClientRect(), p = panel.getBoundingClientRect();
      const top = p.top - box.top, x0 = t.left - box.left, x1 = t.right - box.left;
      const inv = lengthVar(el, '--inv', 10);
      const rTab = Math.min(inv, (x1 - x0) / 2);
      return {
        pts: [[0, top], [x0, top], [x0, 0], [x1, 0], [x1, top], [W, top], [W, H], [0, H]],
        radii: [tl, inv, rTab, rTab, inv, tr, br, bl],
      };
    },
  };

  /* Merge repeated points and drop points on a straight line, keeping the larger radius. */
  function clean(pts, radii) {
    const P = [], R = [];
    pts.forEach((p, i) => {
      const last = P[P.length - 1];
      if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < .5) { R[R.length - 1] = Math.max(R[R.length - 1], radii[i]); return; }
      P.push(p); R.push(radii[i]);
    });
    if (P.length > 1 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < .5) { R[0] = Math.max(R[0], R.pop()); P.pop(); }
    for (let i = 0; i < P.length && P.length > 3;) {
      const a = P[(i - 1 + P.length) % P.length], b = P[i], c = P[(i + 1) % P.length];
      const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (Math.abs(cross) < .01) { P.splice(i, 1); R.splice(i, 1); } else i++;
    }
    return [P, R];
  }

  /* One corner: Figma-style smoothed corner between incoming direction u and outgoing direction v. */
  function corner(c) {
    const { p, u, v, r, s, convex } = c;
    if (r < .05) return { start: p, d: `L${fx(p[0])} ${fx(p[1])}` };
    const P = (1 + s) * r;
    const arcMeasure = 90 * (1 - s);
    const arcLen = Math.sin(rad(arcMeasure / 2)) * r * Math.SQRT2;
    const alpha = (90 - arcMeasure) / 2;
    const p34 = r * Math.tan(rad(alpha / 2));
    const beta = 45 * s;
    const cc = p34 * Math.cos(rad(beta));
    const dd = cc * Math.tan(rad(beta));
    const b = Math.max(0, (P - arcLen - cc - dd) / 3), a = 2 * b;
    const S = [p[0] - u[0] * P, p[1] - u[1] * P];
    const at = (du, dv) => `${fx(S[0] + u[0] * du + v[0] * dv)} ${fx(S[1] + u[1] * du + v[1] * dv)}`;
    const sweep = convex ? 1 : 0;
    let d = `L${at(0, 0)}`;
    if (b > .01) d += `C${at(a, 0)} ${at(a + b, 0)} ${at(a + b + cc, dd)}`;
    d += `A${fx(r)} ${fx(r)} 0 0 ${sweep} ${at(a + b + cc + arcLen, dd + arcLen)}`;
    if (b > .01) d += `C${at(P, dd + arcLen + cc)} ${at(P, dd + arcLen + cc + b)} ${at(P, P)}`;
    return { start: S, d };
  }

  function pathFor(points, radiiIn, smooth) {
    const [pts, radii] = clean(points, radiiIn);
    const n = pts.length;
    if (n < 3) return '';
    const cs = pts.map((p, i) => {
      const prev = pts[(i - 1 + n) % n], next = pts[(i + 1) % n];
      const lin = Math.hypot(p[0] - prev[0], p[1] - prev[1]), lout = Math.hypot(next[0] - p[0], next[1] - p[1]);
      const u = [(p[0] - prev[0]) / lin, (p[1] - prev[1]) / lin], v = [(next[0] - p[0]) / lout, (next[1] - p[1]) / lout];
      return { p, u, v, lin, lout, want: Math.max(0, radii[i] || 0), convex: u[0] * v[1] - u[1] * v[0] > 0 };
    });
    // Each corner may use its share of both neighbouring edges. Smoothing gives way first, then radius.
    const share = (len, mine, theirs) => (mine + theirs <= len ? mine : len * mine / (mine + theirs || 1));
    cs.forEach((c, i) => {
      const prev = cs[(i - 1 + n) % n], next = cs[(i + 1) % n];
      const wantP = (k) => k.want * (1 + smooth);
      const maxP = Math.min(share(c.lin, wantP(c), wantP(prev)), share(c.lout, wantP(c), wantP(next)));
      let r = c.want, s = smooth;
      if (r * (1 + s) > maxP) { s = r > 0 ? Math.max(0, maxP / r - 1) : 0; if (r > maxP) { r = maxP; s = 0; } }
      c.r = r; c.s = s;
    });
    const segs = cs.map(corner);
    return `M${fx(segs[0].start[0])} ${fx(segs[0].start[1])}${segs.map((g) => g.d).join('')}Z`;
  }

  function build(el) {
    const id = `sh${++uid}`;
    el.insertAdjacentHTML('afterbegin', `<svg class="shape" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop class="s-top" offset="0"/><stop class="s-bot" offset="1"/></linearGradient>
        <linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop class="s-hl" offset="0"/><stop class="s-mid" offset=".42"/><stop class="s-mid" offset=".58"/><stop class="s-shade" offset="1"/></linearGradient>
        <clipPath id="${id}c"><path class="s-path"/></clipPath>
        <filter id="${id}i" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">
          <feFlood class="s-inset-flood" result="c"/>
          <feComposite in="c" in2="SourceAlpha" operator="out" result="o"/>
          <feGaussianBlur in="o" stdDeviation="2.2" result="b"/>
          <feOffset in="b" dy="1.4" result="ob"/>
          <feComposite in="ob" in2="SourceAlpha" operator="in"/>
        </filter>
      </defs>
      <path class="s-path s-fill" fill="url(#${id}f)"/>
      <path class="s-path s-inset" filter="url(#${id}i)"/>
      <g clip-path="url(#${id}c)"><path class="s-path s-ring"/><path class="s-path s-edge" stroke="url(#${id}e)"/></g>
    </svg>`);
    return el.firstElementChild;
  }

  function render(el) {
    const svg = el.querySelector(':scope > .shape');
    if (!svg) return;
    const W = el.offsetWidth, H = el.offsetHeight;
    if (!W || !H) return;
    const cs = getComputedStyle(el);
    const kind = cs.getPropertyValue('--s-kind').trim() || el.dataset.shapeKind || 'rect';
    const geo = (kinds[kind] || kinds.rect)(el, W, H, cs);
    const d = geo ? pathFor(geo.pts, geo.radii, Math.min(1, Math.max(0, parseFloat(cs.getPropertyValue('--smooth')) || 0))) : '';
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.querySelectorAll('.s-path').forEach((p) => p.setAttribute('d', d));
  }

  const ro = new ResizeObserver((entries) => entries.forEach((e) => render(e.target)));
  // Tabs and notches depend on other elements: re-render when a tab is selected or a corner button resizes.
  const mo = new MutationObserver((list) => list.forEach((m) => {
    const host = m.target.closest('[data-shaped]');
    if (host) render(host);
  }));

  const DEFAULT_KIND = [['.notch-card', 'notch'], ['.tabs-wrap', 'tabs']];
  function attach(scope = document) {
    const els = [...(scope.matches?.(SELECTOR) ? [scope] : []), ...scope.querySelectorAll(SELECTOR)];
    els.forEach((el) => {
      if ('shaped' in el.dataset) return;
      el.dataset.shaped = '';
      const kind = DEFAULT_KIND.find(([sel]) => el.matches(sel));
      if (kind) el.dataset.shapeKind = kind[1];
      build(el);
      ro.observe(el);
      if (el.matches('.tabs-wrap')) mo.observe(el, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
      if (el.matches('.notch-card')) {
        const btn = el.closest('.notch-host')?.querySelector('.notch-btn');
        if (btn) new ResizeObserver(() => render(el)).observe(btn);
      }
      render(el);
    });
  }
  const refresh = (scope = document) => scope.querySelectorAll('[data-shaped]').forEach(render);

  return { attach, refresh, render, kinds, pathFor, lengthVar };
})();
