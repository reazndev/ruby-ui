/**
 * Runs inside the rendered page and returns its ground and accent colors as `#rrggbb`.
 *
 * Self-contained on purpose: the Worker passes it to `page.evaluate`, so it cannot import anything.
 *
 * Ground: a grid of points over the first screens, each resolved to the background actually painted
 * there (the topmost opaque background, or the canvas color when nothing paints). The color that
 * covers the most points wins, with saturated colors discounted, so a large colored hero does not
 * beat a plain page and one blue card on a page of fifty colors has no chance.
 *
 * Accent: chromatic colors (OKLCH chroma ≥ 0.06) scored by where they appear. Fills of buttons and
 * links, the text of links, and the page's `theme-color` count far more than painted area, which
 * keeps photos, illustrations and one-off badges out. Colors close to each other merge first.
 */
// oxlint-disable-next-line max-lines-per-function -- Puppeteer serializes this function alone. All helpers must travel with it.
export function extractPalette() {
  const SCREENS = 3;
  const STEP = 20;
  const W = window.innerWidth;
  const H = window.innerHeight;

  // Chromium reports CSS Color 4 values (oklch, color(display-p3 …), color-mix) as written, so
  // anything that is not rgb() goes through a 1×1 canvas, which converts every color to sRGB.
  const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const parsed = new Map();
  const parse = (value) => {
    if (!value || value === 'none' || value === 'transparent') {
      return null;
    }
    if (parsed.has(value)) {
      return parsed.get(value);
    }
    let color = null;
    const m = /^rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?\)$/.exec(value);
    if (m) {
      const alpha = parseFloat(m[4] ?? '1') / (m[4]?.endsWith('%') ? 100 : 1);
      color = { r: +m[1], g: +m[2], b: +m[3], a: alpha };
    } else if (pixel) {
      pixel.clearRect(0, 0, 1, 1);
      pixel.fillStyle = '#00000000';
      pixel.fillStyle = value;
      pixel.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
      color = { r, g, b, a: a / 255 };
    }
    parsed.set(value, color);
    return color;
  };

  // sRGB → OKLab → OKLCH, used for the neutral test and to merge near-identical colors.
  const lin = (value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const oklab = ({ r, g, b }) => {
    const [R, G, B] = [lin(r), lin(g), lin(b)];
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  };
  const chroma = (lab) => Math.hypot(lab[1], lab[2]);
  const hex = ({ r, g, b }) =>
    '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

  /** Weighted colors, merged when they sit within `radius` of each other in OKLab. */
  const tally = (radius) => {
    const groups = [];
    return {
      add(rgb, weight) {
        // Faint colors (glows, hairlines, invisible borders) are not what a visitor sees as the brand.
        if (!rgb || rgb.a < 0.5 || weight <= 0) {
          return;
        }
        const lab = oklab(rgb);
        const near = groups.find(
          (g) => Math.hypot(g.lab[0] - lab[0], g.lab[1] - lab[1], g.lab[2] - lab[2]) < radius,
        );
        if (!near) {
          return void groups.push({ rgb, lab, weight, top: weight });
        }
        // The heavier member names the group, so the result is a color the page really uses.
        if (weight > near.top) {
          Object.assign(near, { rgb, lab, top: weight });
        }
        near.weight += weight;
      },
      groups: () => groups,
    };
  };

  const isMedia = (el) => /^(IMG|VIDEO|CANVAS|PICTURE|IFRAME|svg|OBJECT|EMBED)$/.test(el.tagName);
  const isInteractive = (el) =>
    !!el.closest(
      'a[href], button, [role="button"], input[type="submit"], input[type="button"], summary',
    );
  // The grid meets the same ancestors thousands of times; each is styled once.
  const backgrounds = new Map();
  const bgOf = (el) => {
    if (!backgrounds.has(el)) {
      const c = parse(getComputedStyle(el).backgroundColor);
      backgrounds.set(el, c && c.a >= 0.6 ? c : null);
    }
    return backgrounds.get(el);
  };
  const canvas = bgOf(document.documentElement) ??
    bgOf(document.body) ?? { r: 255, g: 255, b: 255, a: 1 };

  // Ground: what is painted at each grid point, screen by screen.
  const ground = tally(0.025);
  const fills = tally(0.04);
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - H);
  function paintedAt(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (isMedia(el)) {
        return null;
      }
      const color = bgOf(el);
      if (!color) {
        continue;
      }
      if (isInteractive(el)) {
        fills.add(color, 4);
      }
      return color;
    }
    return canvas;
  }
  function sampleScreens() {
    for (let screen = 0; screen < SCREENS; screen++) {
      const y0 = Math.min(screen * H, maxScroll);
      if (screen > 0 && y0 === Math.min((screen - 1) * H, maxScroll)) {
        break;
      }
      // Instant, or a page with smooth scrolling would still sit at the top while the grid is read.
      window.scrollTo({ top: y0, behavior: 'instant' });
      for (let y = STEP / 2; y < H; y += STEP) {
        for (let x = STEP / 2; x < W; x += STEP) {
          const painted = paintedAt(x, y);
          if (!painted) {
            continue;
          }
          const lab = oklab(painted);
          // Saturated grounds are rare; a colored hero or banner should not outvote the page.
          ground.add(painted, chroma(lab) > 0.08 ? 0.35 : 1);
        }
      }
    }
  }
  sampleScreens();
  window.scrollTo({ top: 0, behavior: 'instant' });
  const bg = ground.groups().sort((a, b) => b.weight - a.weight)[0] ?? {
    rgb: canvas,
    lab: oklab(canvas),
  };

  // Accent candidates. Strong signals first: interactive fills (sampled above), link and button
  // text and borders, the page's theme-color, and custom properties named like a brand color.
  // Weak signals only matter on monochrome pages whose brand lives in the logo, headings or art.
  const accents = tally(0.06);
  const probe = document.createElement('i');
  document.body.append(probe);
  const resolve = (css) => {
    probe.style.color = '';
    probe.style.color = css;
    return probe.style.color ? parse(getComputedStyle(probe).color) : null;
  };
  for (const g of fills.groups()) {
    accents.add(g.rgb, g.weight);
  }
  // Weak: colored areas such as banners and section fills, by the grid points they cover.
  for (const g of ground.groups()) {
    if (g !== bg) {
      accents.add(g.rgb, g.weight * 0.02);
    }
  }
  const visible = (el) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return null;
    }
    const style = getComputedStyle(el);
    return style.visibility === 'hidden' || +style.opacity === 0 ? null : style;
  };
  function interactiveAccents() {
    for (const el of document.querySelectorAll('a[href], button, [role="button"]')) {
      const style = visible(el);
      if (!style) {
        continue;
      }
      accents.add(parse(style.color), Math.min((el.textContent ?? '').trim().length, 40) * 0.5);
      const border = parse(style.borderTopColor);
      if (border && parseFloat(style.borderTopWidth) >= 1) {
        accents.add(border, 6);
      }
    }
    const meta = document.querySelector('meta[name="theme-color"]')?.getAttribute('content');
    if (meta) {
      accents.add(resolve(meta), 400);
    }
    const root = getComputedStyle(document.documentElement);
    for (const name of Array.from(root)
      .filter((n) => /^--.*(primary|accent|brand)/i.test(n))
      .slice(0, 40)) {
      accents.add(resolve(root.getPropertyValue(name).trim()), 60);
    }
  }
  interactiveAccents();
  // Weak: logo and icon paint near the top, text colors, and gradient stops on large surfaces.
  function decorativeAccents() {
    for (const el of document.querySelectorAll(
      'header svg *, nav svg *, a[href="/"] svg *, [class*="logo" i] svg *',
    )) {
      const style = visible(el);
      if (!style) {
        continue;
      }
      accents.add(parse(style.fill), 3);
      accents.add(parse(style.stroke), 2);
    }
    for (const el of document.querySelectorAll('h1, h2, h3, p, span, strong, em, code, li')) {
      if (!el.firstChild || el.firstChild.nodeType !== Node.TEXT_NODE) {
        continue;
      }
      const style = visible(el);
      if (!style) {
        continue;
      }
      accents.add(parse(style.color), Math.min(el.firstChild.textContent.trim().length, 60) * 0.05);
    }
    for (const el of document.querySelectorAll('body *')) {
      const image = getComputedStyle(el).backgroundImage;
      if (!image.includes('gradient')) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      const weight = Math.min((rect.width * rect.height) / (W * H), 1) * 8;
      for (const stop of image.match(/(?:rgba?|oklch|oklab|lch|lab|hsla?|color)\([^()]*\)/g) ??
        []) {
        accents.add(parse(stop), weight);
      }
    }
  }
  decorativeAccents();
  probe.remove();

  // The browser's default link colors mean "unstyled", not a brand.
  const unstyled = ['#0000ee', '#551a8b'];

  const accent = accents
    .groups()
    .filter((g) => {
      const [L] = g.lab;
      const far =
        Math.hypot(g.lab[0] - bg.lab[0], g.lab[1] - bg.lab[1], g.lab[2] - bg.lab[2]) > 0.12;
      return chroma(g.lab) >= 0.06 && L > 0.25 && L < 0.93 && far && !unstyled.includes(hex(g.rgb));
    })
    .sort((a, b) => b.weight - a.weight)[0];

  return { bg: hex(bg.rgb), accent: accent ? hex(accent.rgb) : null };
}
