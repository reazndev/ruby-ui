/* Shared by the sketch and the style builder: motion helpers, component markup and behavior. */
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  remove: (k) => { try { localStorage.removeItem(k); } catch {} },
};
const speed = () => parseFloat(getComputedStyle(root).getPropertyValue('--speed')) || 0;
const ms = (base) => base * speed();
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

/* ── Motion rules shared by every component ───────────────────────────────
   1. Origin: motion starts where the user acted (the clicked trigger, the side they moved toward).
   2. Direction: content that changes slides in the direction of travel.
   3. Blur: things that travel get a short motion blur along their path, peaking mid-way.
   4. Hover zones: inside a group, the nearest item is always the hovered one; gaps are never dead. */
const EASE_IO = 'cubic-bezier(.65, 0, .35, 1)';
const blurDefs = (() => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.prepend(svg);
  return svg;
})();
let blurId = 0;
/* Directional motion blur: blurs only along the axis of travel for `duration` ms. */
function motionBlur(el, duration, amount, axis = 'x') {
  if (!duration || amount < .3) return;
  const id = `mb${++blurId}`;
  blurDefs.insertAdjacentHTML('beforeend', `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0"/></filter>`);
  const filter = blurDefs.lastElementChild, blur = filter.firstElementChild;
  el.style.filter = `url(#${id})`;
  const t0 = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - t0) / duration);
    const v = (amount * Math.sin(Math.PI * t)).toFixed(2);
    blur.setAttribute('stdDeviation', axis === 'x' ? `${v} 0` : `0 ${v}`);
    if (t < 1) requestAnimationFrame(tick);
    else { if (el.style.filter === `url("#${id}")` || el.style.filter === `url(#${id})`) el.style.filter = ''; filter.remove(); }
  };
  requestAnimationFrame(tick);
}
/* Swap the content of `body` (inside a clipping `clip`) so the old content leaves and the new
   content arrives in the direction of travel (dir 1 = moving right, -1 = moving left). */
function swapContent(clip, body, fill, dir, host = clip) {
  if (!speed() || !dir) { fill(body); return; }
  const old = body.cloneNode(true);
  old.classList.add('swap-out');
  old.style.left = `${body.offsetLeft}px`;
  old.style.top = `${body.offsetTop}px`;
  clip.append(old);
  const w0 = host.offsetWidth;
  fill(body);
  const w1 = host.offsetWidth;
  const duration = ms(280), shift = 12 * dir;
  if (w0 !== w1) host.animate([{ width: `${w0}px` }, { width: `${w1}px` }], { duration, easing: EASE_IO });
  old.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-shift}px)`, opacity: 0 }], { duration: duration * .75, easing: EASE_IO, fill: 'forwards' })
    .finished.then(() => old.remove());
  body.animate([{ transform: `translateX(${shift}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration, easing: EASE_IO });
  motionBlur(old, duration * .75, 1.2);
  motionBlur(body, duration, 1.2);
}
/* Nearest-item hover inside a group, so the pointer always has exactly one item under it. */
function hoverZone(group, itemSelector, onHot) {
  let hot = null;
  const set = (el) => {
    if (el === hot) return;
    const prev = hot;
    prev?.removeAttribute('data-hot');
    hot = el;
    el?.setAttribute('data-hot', '');
    onHot?.(el, prev);
  };
  group.addEventListener('pointermove', (e) => {
    let best = null, bestD = Infinity;
    $$(itemSelector, group).forEach((item) => {
      if (item.disabled || !item.offsetParent) return;
      const r = item.getBoundingClientRect();
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = item; }
    });
    set(best);
  });
  group.addEventListener('pointerleave', () => set(null));
  return { set };
}
/* Point a popup's transform-origin at the centre of the element that opened it. */
function originFrom(trigger, popup) {
  const t = trigger.getBoundingClientRect(), p = popup.getBoundingClientRect();
  const sx = p.width / popup.offsetWidth || 1, sy = p.height / popup.offsetHeight || 1;
  popup.style.transformOrigin = `${(t.left + t.width / 2 - p.left) / sx}px ${(t.top + t.height / 2 - p.top) / sy}px`;
}

/* Directions are presets: knob values, a primary recipe and a spring bounce. */
/* The Linear base: the one style we continue with. */
const DIRS = [{
  id: 'linear', letter: 'L', name: 'Linear', from: 'the Linear base', primary: 'ruby',
  note: 'Linear colors, lowkey 3D, pill controls, 20px cards, G2 corners and inverted corners.',
  knobs: { depth: .45, hl: .6, grad: .35, ring: 1.15, r: 999, rCard: 20, bounce: .12, density: .95, weight: 500, weightContent: 400, glass: 0, smooth: .6 },
  variants: { toast: 'c' },
}];
const KNOB_DEFAULTS = { density: 1, weight: 500, weightContent: 400, glass: 0, smooth: .6 };

/* A damped spring sampled into a CSS linear() easing, so CSS and JS share one motion curve. */
function springEasing(bounce) {
  const z = Math.max(.08, 1 - bounce);
  const w = z < 1 ? 6.6 / z : 9;
  const pts = Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    if (z >= 1) return 1 - (1 + w * t) * Math.exp(-w * t);
    const wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
  });
  pts[48] = 1;
  return `linear(${pts.map((p) => +p.toFixed(4)).join(', ')})`;
}
const supportsLinear = CSS.supports('transition-timing-function', 'linear(0, 1)');
const setSpring = (el, bounce) => supportsLinear && el.style.setProperty('--ease-spring', springEasing(bounce));
setSpring(root, .15);

/* Knobs live on a .dir element so the layer recipes resolve with them. */
function applyStyle(el, { knobs, primary }) {
  const { depth, hl, grad, ring, r, rCard, bounce, density, weight, weightContent, glass, smooth } = { ...KNOB_DEFAULTS, ...knobs };
  Object.entries({ depth, hl, grad, ring, density, weight, glass, smooth }).forEach(([k, v]) => el.style.setProperty(`--${k}`, v));
  el.style.setProperty('--weight-content', weightContent);
  el.style.setProperty('--r', `${r}px`);
  el.style.setProperty('--r-card', `${rCard}px`);
  el.dataset.primary = primary;
  setSpring(el, bounce);
}

/* Variant picks become data-v-<group> attributes; variant CSS is scoped under them. */
function applyVariants(el, variants = {}) {
  Object.entries(variants).forEach(([g, v]) => { el.dataset[`v${g[0].toUpperCase()}${g.slice(1)}`] = v; });
}

/* Segmented controls */
function placeThumb(seg, animate) {
  const on = $('[aria-checked="true"]', seg);
  const thumb = $('.seg-thumb', seg);
  if (!on || !thumb) return;
  if (!animate) seg.classList.add('still');
  else motionBlur(thumb, ms(260), Math.min(1.6, Math.abs(on.offsetLeft - (parseFloat(thumb.style.transform.replace(/[^\d.-]/g, '')) || 0)) / 25));
  thumb.style.width = `${on.offsetWidth}px`;
  thumb.style.transform = `translateX(${on.offsetLeft}px)`;
  if (!animate) { void thumb.offsetWidth; seg.classList.remove('still'); }
}
function initSeg(seg, onChange) {
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button[role="radio"]');
    if (!b) return;
    $$('button[role="radio"]', seg).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    placeThumb(seg, true);
    onChange?.(b.dataset.v);
  });
  seg.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const btns = $$('button[role="radio"]', seg);
    const i = btns.findIndex((x) => x.getAttribute('aria-checked') === 'true');
    const n = btns[(i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length];
    n.click(); n.focus(); e.preventDefault();
  });
  placeThumb(seg, false);
}

/* Sliding number: each digit is a 0–9 column that springs to its value */
function slidingNumber(el) {
  let shape = '';
  return (value) => {
    const text = value.toLocaleString('en-US');
    const nextShape = text.replace(/\d/g, '0');
    if (nextShape !== shape) {
      shape = nextShape;
      el.classList.add('still');
      el.innerHTML = [...text].map((c) => /\d/.test(c)
        ? `<span class="dg"><span class="strip">${'0123456789'.split('').map((d) => `<span>${d}</span>`).join('')}</span></span>`
        : `<span>${c}</span>`).join('');
      void el.offsetWidth;
      el.classList.remove('still');
    }
    const strips = $$('.strip', el);
    [...text.replace(/\D/g, '')].forEach((d, i) => { strips[i].style.transform = `translateY(${-d * 1.15}em)`; });
    el.setAttribute('aria-label', `${text} credits`);
  };
}

/* Toasts: newest in front, older ones tucked behind; hover expands the stack */
const toaster = $('#toaster');
let toasts = [];
let expanded = false;
function layoutToasts() {
  let offset = 0;
  toasts.forEach((t, i) => {
    const h = t.el.offsetHeight;
    const y = expanded ? -offset : -i * 12;
    const s = expanded ? 1 : 1 - i * .05;
    t.el.style.transform = `translateY(${y}px) scale(${s})`;
    t.el.style.opacity = i < 3 ? '1' : '0';
    t.el.style.zIndex = String(100 - i);
    offset += h + 10;
  });
  toaster.style.setProperty('--stack-h', `${expanded ? offset : (toasts[0]?.el.offsetHeight || 0) + 24}px`);
}
function dismiss(t) {
  if (!toasts.includes(t)) return;
  toasts = toasts.filter((x) => x !== t);
  t.el.style.opacity = '0';
  t.el.style.transform = 'translateY(20px) scale(.96)';
  setTimeout(() => t.el.remove(), ms(480) + 30);
  layoutToasts();
}
function arm(t, delay) { clearTimeout(t.timer); t.timer = setTimeout(() => dismiss(t), delay); }
/* decorate(el) lets a page give the toast a direction or variant before it appears */
async function toast(title, body, decorate) {
  const el = document.createElement('li');
  el.className = 'toast';
  decorate?.(el);
  el.innerHTML = `<svg class="ic"><use href="#i-check"/></svg><b></b><span></span>`;
  $('b', el).textContent = title;
  $('span', el).textContent = body;
  el.style.transform = 'translateY(110%) scale(.96)';
  el.style.opacity = '0';
  toaster.append(el);
  Shape.attach(el);
  const t = { el };
  toasts.unshift(t);
  el.addEventListener('click', () => dismiss(t));
  await nextFrame();
  layoutToasts();
  if (!expanded) arm(t, 4000);
}
toaster.addEventListener('pointerenter', () => { expanded = true; toasts.forEach((t) => clearTimeout(t.timer)); layoutToasts(); });
toaster.addEventListener('pointerleave', () => { expanded = false; toasts.forEach((t, i) => arm(t, 2200 + i * 300)); layoutToasts(); });

/* Tabs: swap the panel and move the indicator */
const PANELS = {
  csv: `<table class="tbl"><thead><tr><th></th><th>provider</th><th class="n">sessions</th><th class="n">tokens</th><th class="n">cost (USD)</th></tr></thead><tbody>
    <tr><td class="ix">1</td><td>codex</td><td class="n">24</td><td class="n">1,483,200</td><td class="n">18.42</td></tr>
    <tr><td class="ix">2</td><td>cursor</td><td class="n">12</td><td class="n">642,800</td><td class="n">7.51</td></tr>
    <tr><td class="ix">3</td><td>opencode</td><td class="n">8</td><td class="n">318,400</td><td class="n">3.19</td></tr></tbody></table>`,
  readme: `<div class="readme"><h3>Ruby components</h3><p>Angular and SCSS components built on ng-primitives. Every color, layer and duration comes from tokens, so themes and motion speed apply everywhere at once.</p></div>`,
  diff: `<div class="diff"><div>export function clamp(n, min, max) {</div><div class="del">-  return n;</div><div class="add">+  return Math.min(Math.max(n, min), max);</div><div>}</div></div>`,
};
function placeTabIndicator(bar, animate) {
  const on = $('.tab[aria-selected="true"]', bar);
  if (!on) return;
  if (!animate) bar.classList.add('still');
  bar.style.setProperty('--ind-x', `${on.offsetLeft}px`);
  bar.style.setProperty('--ind-w', `${on.offsetWidth}px`);
  if (!animate) { void bar.offsetWidth; bar.classList.remove('still'); }
}
function initTabs(wrap) {
  const panel = $('.tabpanel', wrap);
  const bar = $('.tabbar', wrap);
  const tabs = $$('.tab', wrap);
  const show = (tab, animate) => {
    const prev = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    const dir = Math.sign(tabs.indexOf(tab) - prev);
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    panel.innerHTML = PANELS[tab.dataset.panel];
    placeTabIndicator(bar, animate);
    if (animate && speed() > 0 && dir) {
      const duration = ms(300);
      panel.firstElementChild.animate([{ opacity: 0, transform: `translateX(${16 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration, easing: EASE_IO });
      motionBlur(panel.firstElementChild, duration, 1.6);
    }
  };
  wrap.addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) show(t, true); });
  hoverZone(bar, '.tab');
  show($('.tab[aria-selected="true"]', wrap), false);
}

/* Action bar tooltip: follows the nearest button, glides with ease-in-out and motion blur,
   and swaps its label in the direction the pointer is moving. */
function initTip(bar) {
  const tip = $('.tip', bar);
  const clip = $('.tip-clip', tip);
  const body = $('.tip-body', tip);
  let shownFor = null;
  const fill = (b) => (el) => { $('.tip-label', el).textContent = b.dataset.tip; $('kbd', el).textContent = b.dataset.kbd; };
  const show = (b) => {
    if (!b?.dataset.tip) { hide(); return; }
    const x = b.offsetLeft + b.offsetWidth / 2;
    if (!shownFor) {
      fill(b)(body);
      tip.classList.add('jump');
      tip.style.setProperty('--x', `${x}px`);
      void tip.offsetWidth;
      tip.classList.remove('jump');
    } else if (shownFor !== b) {
      const from = shownFor.offsetLeft + shownFor.offsetWidth / 2;
      swapContent(clip, body, fill(b), Math.sign(x - from), tip);
      tip.style.setProperty('--x', `${x}px`);
      motionBlur(tip, ms(280), Math.min(1.8, Math.abs(x - from) / 40));
    }
    tip.classList.add('on');
    shownFor = b;
  };
  const hide = () => { tip.classList.remove('on'); shownFor = null; };
  hoverZone(bar, '.btn, .ibtn', (b) => show(b));
  bar.addEventListener('focusin', (e) => show(e.target.closest('.btn, .ibtn')));
  bar.addEventListener('focusout', (e) => { if (!bar.contains(e.relatedTarget)) hide(); });
}

/* Split button menu */
function initSplit(split) {
  const toggle = $('.split-toggle', split);
  const menu = $('.menu', split);
  const setOpen = (open) => {
    if (open) originFrom(toggle, menu);
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) $('.mi', menu).focus({ preventScroll: true });
  };
  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
  document.addEventListener('pointerdown', (e) => { if (!split.contains(e.target)) setOpen(false); });
  split.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { setOpen(false); toggle.focus(); }
    if (['ArrowDown', 'ArrowUp'].includes(e.key) && menu.classList.contains('open')) {
      const items = $$('.mi', menu);
      const i = items.indexOf(document.activeElement);
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
      e.preventDefault();
    }
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('.mi')) setOpen(false); });
  hoverZone(menu, '.mi');
}

/* Component markup. Every page renders from here; variants restyle it with CSS only. */
let uid = 0;
const COMPONENTS = {
  buttons: () => `
    <div class="row">
      <div class="split">
        <button class="btn btn-primary" data-toast="Deploying|Building the preview for main">Deploy</button>
        <button class="btn btn-primary split-toggle" aria-haspopup="menu" aria-expanded="false" aria-label="More deploy options"><svg class="ic"><use href="#i-chevron"/></svg></button>
        <div class="menu" role="menu">
          <button class="mi" role="menuitem" data-toast="Deploying|Shipping main to production"><svg class="ic"><use href="#i-rocket"/></svg>Deploy to production<kbd>⏎</kbd></button>
          <button class="mi" role="menuitem" data-toast="Scheduled|Deploys tonight at 22:00"><svg class="ic"><use href="#i-calendar"/></svg>Schedule deploy<kbd>S</kbd></button>
          <hr>
          <button class="mi" role="menuitem" data-toast="Preview ready|Copied the preview link"><svg class="ic"><use href="#i-search"/></svg>Open preview<kbd>P</kbd></button>
        </div>
      </div>
      <button class="btn btn-secondary">Share</button>
      <button class="btn btn-ghost">Cancel</button>
    </div>
    <div class="row">
      <button class="btn btn-secondary btn-sm"><svg class="ic"><use href="#i-plus"/></svg>New project</button>
      <button class="btn btn-primary btn-sm" data-toast="Saved|All changes are stored">Save</button>
      <button class="btn btn-secondary btn-sm" disabled>Disabled</button>
    </div>`,
  actionbar: () => `
    <div class="tray actionbar">
      <button class="btn btn-secondary"><svg class="ic"><use href="#i-reply"/></svg>Reply</button>
      <button class="ibtn" data-tip="Forward" data-kbd="F" aria-label="Forward"><svg class="ic"><use href="#i-forward"/></svg></button>
      <button class="ibtn" data-tip="Archive" data-kbd="E" aria-label="Archive"><svg class="ic"><use href="#i-archive"/></svg></button>
      <button class="ibtn" data-tip="Snooze" data-kbd="H" aria-label="Snooze"><svg class="ic"><use href="#i-clock"/></svg></button>
      <button class="ibtn" data-tip="Delete" data-kbd="#" aria-label="Delete"><svg class="ic"><use href="#i-trash"/></svg></button>
      <div class="tip" aria-hidden="true"><span class="tip-clip"><span class="tip-body"><span class="tip-label"></span><kbd></kbd></span></span></div>
    </div>`,
  segmented: () => `
    <div class="seg" role="radiogroup" aria-label="Range">
      <span class="seg-thumb"></span>
      <button role="radio" aria-checked="false">Day</button>
      <button role="radio" aria-checked="true">Week</button>
      <button role="radio" aria-checked="false">Month</button>
    </div>`,
  switch: () => `
    <div class="sw-row"><span>Auto-deploy main</span><button class="switch" role="switch" aria-checked="true" aria-label="Auto-deploy main"></button></div>
    <div class="sw-row"><span>Preview comments</span><button class="switch" role="switch" aria-checked="false" aria-label="Preview comments"></button></div>`,
  tabs: () => `
    <div class="tabs-wrap">
      <div class="tabbar" role="tablist" aria-label="Files">
        <span class="tab-ind" aria-hidden="true"></span>
        <button class="tab" role="tab" aria-selected="false" data-panel="diff"><svg class="ic"><use href="#i-diff"/></svg>Diff</button>
        <button class="tab" role="tab" aria-selected="false" data-panel="readme"><svg class="ic"><use href="#i-file"/></svg>README.md</button>
        <button class="tab" role="tab" aria-selected="true" data-panel="csv"><svg class="ic"><use href="#i-sheet"/></svg>usage.csv</button>
      </div>
      <div class="tabpanel" role="tabpanel"></div>
    </div>`,
  field: () => { const id = `f${++uid}`; return `
    <div class="fieldset">
      <label class="lbl" for="${id}-name">Project name</label>
      <div class="field"><input id="${id}-name" value="portfolio-v3"></div>
      <span class="help">Lowercase letters, numbers and dashes.</span>
    </div>
    <div class="fieldset">
      <label class="lbl" for="${id}-search">Search</label>
      <div class="field"><svg class="ic"><use href="#i-search"/></svg><input id="${id}-search" placeholder="Find a component"><kbd>⌘</kbd><kbd>K</kbd></div>
    </div>`; },
  card: () => `
    <div class="notch-host">
      <div class="notch-wrap">
        <div class="notch-card">
          <div class="top"><span class="lbl">Credits</span></div>
          <div class="num" aria-live="polite"></div>
          <span class="help">Resets on the 1st</span>
          <div class="row">
            <button class="btn btn-primary btn-sm" data-act="add">Add 25</button>
            <button class="btn btn-secondary btn-sm" data-act="shuffle">Shuffle</button>
          </div>
        </div>
      </div>
      <button class="btn btn-secondary btn-icon notch-btn" aria-label="Notify me" data-toast="Alerts on|We'll tell you when credits run low"><svg class="ic"><use href="#i-bell"/></svg></button>
    </div>`,
  toast: () => `
    <div class="toast toast-static"><svg class="ic"><use href="#i-check"/></svg><b>Deployed</b><span>main is live on production</span></div>
    <button class="btn btn-secondary btn-sm" data-toast="Deployed|main is live on production">Show a toast</button>`,
};

/* Wire every interactive part inside a container. onToast(title, body, sourceEl) shows a toast. */
function wireUp(container, onToast) {
  $$('.split', container).forEach(initSplit);
  $$('.actionbar', container).forEach(initTip);
  $$('.tabs-wrap', container).forEach(initTabs);
  $$('.seg', container).forEach((s) => initSeg(s));
  $$('.switch', container).forEach((s) => s.addEventListener('click', () => s.setAttribute('aria-checked', String(s.getAttribute('aria-checked') !== 'true'))));
  Shape.attach(container);
  $$('.num', container).forEach((el) => {
    const setNum = slidingNumber(el);
    let credits = 1284;
    setNum(credits);
    el.closest('.notch-card').addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'add') setNum(credits += 25);
      if (act === 'shuffle') setNum(credits = 900 + Math.floor(Math.random() * 8800));
    });
  });
  container.addEventListener('click', (e) => {
    const t = e.target.closest('[data-toast]');
    if (t) { const [title, body] = t.dataset.toast.split('|'); onToast(title, body, t); }
  });
}
const relayout = (scope = document) => {
  $$('.seg', scope).forEach((s) => placeThumb(s, false));
  $$('.tabbar', scope).forEach((b) => placeTabIndicator(b, false));
  Shape.refresh(scope);
};

/* Theme, font and motion speed controls in the top bar */
function initGlobalControls(onSpeed) {
  // A pick that matches the device is forgotten, so the page follows the device again.
  const device = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const applyTheme = (v) => {
    if (v === device()) { delete root.dataset.theme; store.remove('sk-theme'); }
    else { root.dataset.theme = v; store.set('sk-theme', v); }
  };
  const applyFont = (v) => { v === 'figtree' ? root.dataset.font = 'figtree' : delete root.dataset.font; store.set('sk-type', v); document.fonts.ready.then(() => requestAnimationFrame(() => relayout())); };
  const applySpeed = (v) => { root.dataset.speed = v; store.set('sk-speed', v); onSpeed?.(); };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const initial = { theme: ['light', 'dark'].find((t) => t === store.get('sk-theme')) || device(), font: store.get('sk-type') || 'round', speed: store.get('sk-speed') || (reduced ? '0' : '2') };
  applyTheme(initial.theme); applyFont(initial.font); applySpeed(initial.speed);
  const controls = { theme: applyTheme, font: applyFont, speed: applySpeed };
  $$('.bar .seg').forEach((seg) => {
    const key = seg.dataset.ctl;
    $$('button', seg).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === initial[key])));
    initSeg(seg, controls[key]);
  });
  Shape.attach(document);
  document.fonts.ready.then(() => relayout());
  addEventListener('resize', () => relayout());
}
