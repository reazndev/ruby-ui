/*
 * Reads real content into skeleton bones. Framework-free.
 *
 * Every line of text becomes a bar from the font's ascender to its descender; media, form controls
 * and small painted boxes holding at most one label (buttons, chips, badges, avatars) become one
 * block each, with their own corners. Larger painted boxes (cards, tiles) keep their paint and are
 * read inside. Overlapping circular blocks (avatar groups, status dots) keep their ring cut so
 * bones never paint on top of each other. Rects are relative to the layer the bones are drawn in.
 */
import type { Point, ShapeGeometry } from '../../foundations/shape/geometry';

/** One bone, in the layer's own (unscaled) pixels. Radii: top-left, top-right, bottom-right, bottom-left. */
export interface Bone {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radii: readonly [number, number, number, number];
  /** Custom outline (e.g. a ring-bitten circle for overlapping avatars). Falls back to the rect. */
  readonly geometry?: ShapeGeometry;
}

/** An element that appears when the content is revealed: a block, or the parent of a line of text. */
export interface RevealPiece {
  readonly el: HTMLElement;
  /** Its box in the layer, which orders the reveal from the side it comes in from. */
  readonly box: Rect;
  readonly block: boolean;
}

/** Attribute that leaves an element and everything in it as it is while loading. */
export const SKIP_ATTR = 'rubySkeletonSkip';
/** Attribute that draws an element as one bone; a value sets its corner radius (`50%`, `6px`). */
export const BONE_ATTR = 'rubyBone';
/** Set on elements drawn as one block while loading, so CSS can hide their own paint. */
export const COVERED_ATTR = 'data-ruby-bone';

const MEDIA = new Set(['img', 'svg', 'video', 'canvas', 'picture', 'iframe', 'object', 'ruby-icon']);
const CONTROLS = new Set(['input', 'textarea', 'select', 'progress', 'meter']);
/** Table parts are always read inside: a painted header cell is a cell, not a control. */
const TABLE_PARTS = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td']);
/** The shape engine's paint and focus ring: part of their parent's surface, never content. */
const PAINT_LAYERS = new Set(['ruby-shape', 'ruby-shape-ring']);
/** A painted box holding one label is a control up to this height; taller, it is a tile to read inside. */
const CONTROL_MAX_HEIGHT = 64;
/** Icons up to this size get round bones; a bare glyph has no corners of its own. */
const ICON_MAX = 32;
/** Corner radius of a canvas bone; a canvas has no corners of its own. */
const CANVAS_RADIUS = 12;
/** Pieces of text closer than this (× font size) on one line in the same block are one label and one bar. */
const SAME_LABEL_GAP = 0.5;
const TAU = Math.PI * 2;

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Metrics {
  ascent: number;
  descent: number;
  ascender: number;
  descender: number;
}

let context: CanvasRenderingContext2D | null | undefined;
const fontMetrics = new Map<string, Metrics | null>();

/**
 * Explicit canvas font string built from longhands. `getComputedStyle(el).font` returns `""` in
 * Chromium whenever `font-variant-numeric` or a non-keyword weight is set, which silently fell
 * back to `10px sans-serif`.
 */
function fontSpec(cs: CSSStyleDeclaration): string {
  const style = cs.fontStyle && cs.fontStyle !== 'normal' ? `${cs.fontStyle} ` : '';
  const weight = cs.fontWeight || '400';
  const size = cs.fontSize || '16px';
  const family = cs.fontFamily || 'sans-serif';
  return `${style}${weight} ${size} ${family}`;
}

/** The font's box and its ink above and below the baseline, measured once per font. */
function metricsOf(cs: CSSStyleDeclaration): Metrics | null {
  const font = fontSpec(cs);
  if (!fontMetrics.has(font)) {
    context ??= document.createElement('canvas').getContext('2d');
    if (!context) return null;
    context.font = font;
    const box = context.measureText('Hg');
    const ascent = box.fontBoundingBoxAscent;
    const descent = box.fontBoundingBoxDescent;
    fontMetrics.set(
      font,
      ascent > 0
        ? {
            ascent,
            descent,
            ascender: context.measureText('Hdlk').actualBoundingBoxAscent,
            descender: context.measureText('gjpy').actualBoundingBoxDescent,
          }
        : null,
    );
  }
  return fontMetrics.get(font) ?? null;
}

const TRANSPARENT = /^transparent$|[,/]\s*0\)$/;
const isColor = (value: string) => !!value && !TRANSPARENT.test(value.trim());

/** A one-sided inset hairline (a row divider drawn as a shadow) separates; it does not make a box. */
function shadowPaints(boxShadow: string): boolean {
  if (!boxShadow || boxShadow === 'none') return false;
  return boxShadow.split(/,(?![^(]*\))/).some((shadow) => {
    const [x = 0, y = 0, blur = 0, spread = 0] = (shadow.replace(/rgba?\([^)]*\)|color-mix\(.*\)|#\w+/g, '').match(/-?[\d.]+px/g) ?? []).map(parseFloat);
    const divider = shadow.includes('inset') && !blur && !spread && (x === 0) !== (y === 0);
    const invisible = TRANSPARENT.test(shadow.replace(/\s*-?[\d.]+px/g, '').replace('inset', '').trim());
    return !divider && !invisible;
  });
}

const SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const;
const bordered = (cs: CSSStyleDeclaration) =>
  SIDES.every((side) => cs[`border${side}Style`] !== 'none' && parseFloat(cs[`border${side}Width`]) > 0 && isColor(cs[`border${side}Color`]));

/** Whether the box paints a surface of its own: fill, image, shadow, full border, or shape-engine paint. */
function isPainted(el: Element, cs: CSSStyleDeclaration): boolean {
  if (el.hasAttribute('data-shaped')) return ['--s-top', '--s-bot', '--s-ring'].some((v) => isColor(cs.getPropertyValue(v)));
  return isColor(cs.backgroundColor) || cs.backgroundImage !== 'none' || shadowPaints(cs.boxShadow) || bordered(cs);
}

const tagOf = (el: Element) => el.localName;
const isPaintLayer = (el: Element) => [...el.classList].some((c) => PAINT_LAYERS.has(c));

/** Non-empty text rects of one text node, trimmed of the whitespace around it. */
function textRects(node: Text, range: Range): DOMRect[] {
  const start = node.data.search(/\S/);
  if (start < 0) return [];
  range.setStart(node, start);
  range.setEnd(node, node.data.trimEnd().length);
  return [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
}

/** Counts the labels inside an element as 0, 1 or 2 (two or more): text on one line close together is one. */
function labelCount(el: Element, range: Range): number {
  const fontSize = parseFloat(getComputedStyle(el).fontSize) || 16;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let label: Rect | null = null;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (parent) {
      const pcs = getComputedStyle(parent);
      if (pcs.display === 'none' || pcs.visibility === 'hidden' || parseFloat(pcs.opacity) === 0 || pcs.clipPath === 'inset(50%)') continue;
    }
    const clip = parent ? clipWithin(parent, el) : null;
    for (const raw of textRects(node as Text, range)) {
      // Lines scrolled out of an overflow window (a sliding number's other digits) are not labels.
      const r = intersect(raw, clip);
      if (!r || r.bottom - r.top < raw.height * 0.4) continue;
      if (!label) {
        label = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
        continue;
      }
      const sameLine = Math.min(label.bottom, r.bottom) - Math.max(label.top, r.top) >= Math.min(label.bottom - label.top, r.bottom - r.top) / 2;
      const near = r.left - label.right <= fontSize * SAME_LABEL_GAP && label.left - r.right <= fontSize * SAME_LABEL_GAP;
      if (!sameLine || !near) return 2;
      label = { left: Math.min(label.left, r.left), top: Math.min(label.top, r.top), right: Math.max(label.right, r.right), bottom: Math.max(label.bottom, r.bottom) };
    }
  }
  return label ? 1 : 0;
}

const px = (value: string, size: number) => (value.endsWith('%') ? (parseFloat(value) / 100) * size : parseFloat(value) || 0);

function radiiOf(cs: CSSStyleDeclaration, width: number, height: number): [number, number, number, number] {
  const side = Math.min(width, height);
  const r = (v: string) => Math.min(px(v.split(' ')[0], side), side / 2);
  return [r(cs.borderTopLeftRadius), r(cs.borderTopRightRadius), r(cs.borderBottomRightRadius), r(cs.borderBottomLeftRadius)];
}

/** Corners for a block: the `rubyBone` value, its own radius, a same-sized parent's radius, or round for an icon. */
function blockRadii(el: Element, cs: CSSStyleDeclaration, rect: DOMRect): [number, number, number, number] {
  const side = Math.min(rect.width, rect.height);
  const asked = el.getAttribute(BONE_ATTR);
  if (asked) {
    const r = Math.min(px(asked, side), side / 2);
    return [r, r, r, r];
  }
  const own = radiiOf(cs, rect.width, rect.height);
  if (own.some(Boolean) || !MEDIA.has(tagOf(el))) return own;
  for (let parent = el.parentElement; parent; parent = parent.parentElement) {
    const box = parent.getBoundingClientRect();
    if (Math.abs(box.width - rect.width) >= 1.5 || Math.abs(box.height - rect.height) >= 1.5) break;
    const pcs = getComputedStyle(parent);
    const pr = radiiOf(pcs, rect.width, rect.height);
    if (pr.some(Boolean)) return pr;
  }
  if (side <= ICON_MAX) return [side / 2, side / 2, side / 2, side / 2];
  // A canvas draws its own picture (a chart, a dot matrix) on a plain box: soften the bone's corners.
  if (tagOf(el) === 'canvas') return [CANVAS_RADIUS, CANVAS_RADIUS, CANVAS_RADIUS, CANVAS_RADIUS];
  return own;
}

/**
 * The box an element holds in the layout. An absolutely placed canvas or image may bleed past its
 * parent for a glow or shadow (the dot matrix); its bone keeps to the parent's box.
 */
function layoutBox(el: Element, cs: CSSStyleDeclaration): DOMRect {
  const parent = el.parentElement;
  return parent && cs.position === 'absolute' && MEDIA.has(tagOf(el)) ? parent.getBoundingClientRect() : el.getBoundingClientRect();
}

function intersect(a: Rect, b: Rect | null): Rect | null {
  if (!b) return a;
  const r = { left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) };
  return r.right - r.left >= 1 && r.bottom - r.top >= 1 ? r : null;
}

/** The box inside an element's border (and horizontal padding for ellipsis truncation) that clips text. */
function innerClipBox(rect: DOMRect, cs: CSSStyleDeclaration): Rect {
  const bl = parseFloat(cs.borderLeftWidth) || 0;
  const br = parseFloat(cs.borderRightWidth) || 0;
  const bt = parseFloat(cs.borderTopWidth) || 0;
  const bb = parseFloat(cs.borderBottomWidth) || 0;
  const ellipsis = cs.textOverflow === 'ellipsis';
  const pl = ellipsis ? parseFloat(cs.paddingLeft) || 0 : 0;
  const pr = ellipsis ? parseFloat(cs.paddingRight) || 0 : 0;
  return {
    left: rect.left + bl + pl,
    top: rect.top + bt,
    right: rect.right - br - pr,
    bottom: rect.bottom - bb,
  };
}

/** The box that the overflow-clipping elements from `from` up to (not including) `root` leave visible. */
function clipWithin(from: Element, root: Element): Rect | null {
  let clip: Rect | null = null;
  for (let el: Element | null = from; el && el !== root; el = el.parentElement) {
    const cs = getComputedStyle(el);
    if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
    const box = innerClipBox(el.getBoundingClientRect(), cs);
    clip = clip ? (intersect(clip, box) ?? { ...box, right: box.left, bottom: box.top }) : box;
  }
  return clip;
}

/** Nearest block/cell/number-group ancestor so separate flex/grid/table cells never merge into one bar. */
function textGroup(el: Element | null): Element | null {
  for (let cur = el; cur; cur = cur.parentElement) {
    if (cur.classList.contains('ruby-num-cells')) return cur;
    const d = getComputedStyle(cur).display;
    if (d !== 'inline' && d !== 'contents' && !cur.classList.contains('ruby-num-strip') && !cur.classList.contains('ruby-num-dg') && !cur.classList.contains('ruby-num-ch')) {
      return cur;
    }
  }
  return el;
}

interface Line extends Rect {
  fontSize: number;
  group: Element | null;
}

/** Joins pieces of text on one line in the same block that sit close together into one bar. */
function joinLines(lines: Line[]): Line[] {
  const sorted = [...lines].sort((a, b) => a.left - b.left);
  const bars: Line[] = [];
  for (const line of sorted) {
    const bar = bars.find(
      (b) =>
        b.group === line.group &&
        Math.min(b.bottom, line.bottom) - Math.max(b.top, line.top) >= Math.min(b.bottom - b.top, line.bottom - line.top) / 2 &&
        line.left - b.right <= Math.max(b.fontSize, line.fontSize) * SAME_LABEL_GAP,
    );
    if (!bar) {
      bars.push({ ...line });
      continue;
    }
    bar.left = Math.min(bar.left, line.left);
    bar.right = Math.max(bar.right, line.right);
    bar.top = Math.min(bar.top, line.top);
    bar.bottom = Math.max(bar.bottom, line.bottom);
    bar.fontSize = Math.max(bar.fontSize, line.fontSize);
  }
  return bars;
}

/** Points along a circle from angle a0 to a1 (radians, either direction), about every 2px. */
function arc(cx: number, cy: number, r: number, a0: number, a1: number): Point[] {
  const steps = Math.max(8, Math.ceil((Math.abs(a1 - a0) * r) / 2));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / steps;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as Point;
  });
}

interface Circle {
  cx: number;
  cy: number;
  r: number;
}

/** Circle A with a concentric ring bitten out around Circle B (mirrors `ringBiteShape`). */
function ringBiteGeometry(a: Circle, b: Circle, gap: number): ShapeGeometry | null {
  const r0 = a.r;
  const r1 = b.r + gap;
  const d = Math.hypot(b.cx - a.cx, b.cy - a.cy);
  if (d >= r0 + r1 || d + r0 <= r1 || d + r1 <= r0) return null;
  const phi = Math.atan2(b.cy - a.cy, b.cx - a.cx);
  const alpha = Math.acos((r0 * r0 - r1 * r1 + d * d) / (2 * d * r0));
  const outer = arc(a.cx, a.cy, r0, phi + alpha, phi + TAU - alpha);
  const [ex, ey] = outer[outer.length - 1];
  const [sx, sy] = outer[0];
  let b0 = Math.atan2(ey - b.cy, ex - b.cx);
  let b1 = Math.atan2(sy - b.cy, sx - b.cx);
  const mid = phi + Math.PI;
  while (b0 < mid) b0 += TAU;
  while (b0 - mid > Math.PI) b0 -= TAU;
  while (b1 > mid) b1 -= TAU;
  while (mid - b1 > Math.PI) b1 += TAU;
  const inner = arc(b.cx, b.cy, r1, b0, b1).slice(1, -1);
  const points = [...outer, ...inner];
  const radii = points.map((_, i) => (i === 0 || i === outer.length - 1 ? 1.5 : 0));
  return { points, radii };
}

function asCircle(b: Bone): Circle | null {
  if (Math.abs(b.width - b.height) > 1.5 || b.width < 6) return null;
  const r = Math.min(b.width, b.height) / 2;
  if (b.radii.some((v) => v < r - 1)) return null;
  return { cx: b.x + b.width / 2, cy: b.y + b.height / 2, r };
}

function notchGapOf(cs: CSSStyleDeclaration, size: number): number {
  const raw = cs.getPropertyValue('--notch-gap').trim();
  if (/^[\d.]+px$/.test(raw)) return parseFloat(raw);
  return Math.max(2, size * 0.06);
}

interface TextHit {
  readonly raw: Rect;
  readonly visible: Rect;
}

interface Visitor {
  block(el: HTMLElement, cs: CSSStyleDeclaration, rect: Rect): void;
  text(node: Text, cs: CSSStyleDeclaration, hits: TextHit[]): void;
}

/** Walks the content the way the skeleton reads it, calling back for each block and each run of text. */
function walk(root: HTMLElement, layer: Element | null, visitor: Visitor): void {
  const range = document.createRange();
  const isBlock = (el: Element, cs: CSSStyleDeclaration, rect: DOMRect) => {
    if (el.hasAttribute(BONE_ATTR) || MEDIA.has(tagOf(el)) || CONTROLS.has(tagOf(el))) return true;
    if (TABLE_PARTS.has(tagOf(el)) || !isPainted(el, cs)) return false;
    const labels = labelCount(el, range);
    return labels === 0 || (labels === 1 && rect.height <= CONTROL_MAX_HEIGHT);
  };
  const visit = (parent: Element, clip: Rect | null) => {
    for (const node of parent.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        const hits: TextHit[] = [];
        for (const raw of textRects(node as Text, range)) {
          const visible = intersect(raw, clip);
          if (!visible) continue;
          // Skip lines barely peeking into an overflow window (such as adjacent digits in a sliding number).
          if (clip && visible.bottom - visible.top < (raw.bottom - raw.top) * 0.4) continue;
          hits.push({ raw, visible });
        }
        if (hits.length) visitor.text(node as Text, getComputedStyle(parent), hits);
        continue;
      }
      if (!(node instanceof HTMLElement || node instanceof SVGElement) || node === layer) continue;
      const el = node as HTMLElement;
      if (el.hasAttribute(SKIP_ATTR) || isPaintLayer(el)) continue;
      const cs = getComputedStyle(el);
      if (
        cs.display === 'none' ||
        (cs.visibility !== 'visible' && !el.hasAttribute(COVERED_ATTR)) ||
        parseFloat(cs.opacity) === 0 ||
        cs.clipPath === 'inset(50%)'
      ) {
        continue;
      }
      if (cs.display === 'contents') {
        visit(el, clip);
        continue;
      }
      const rect = el.getBoundingClientRect();
      const clips = cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
      // Visually hidden text, for screen readers only.
      if (clips && (rect.width <= 1 || rect.height <= 1)) continue;
      if (isBlock(el, cs, rect)) {
        const visible = intersect(layoutBox(el, cs), clip);
        if (visible && rect.width >= 1 && rect.height >= 1) visitor.block(el, cs, visible);
        continue;
      }
      const inner = clips ? intersect(innerClipBox(rect, cs), clip) : clip;
      // Clipped away entirely: nothing inside shows.
      if (clips && !inner) continue;
      visit(el, inner);
    }
  };
  const cs = getComputedStyle(root);
  const rootRect = root.getBoundingClientRect();
  if (isBlock(root, cs, rootRect)) visitor.block(root, cs, rootRect);
  else visit(root, null);
}

/** Converts viewport rects to the layer's own pixels, undoing any scale on the way. */
function toLayer(layer: HTMLElement) {
  const origin = layer.getBoundingClientRect();
  const sx = layer.offsetWidth ? origin.width / layer.offsetWidth : 1;
  const sy = layer.offsetHeight ? origin.height / layer.offsetHeight : 1;
  return (r: Rect): Rect => ({
    left: (r.left - origin.left) / sx,
    right: (r.right - origin.left) / sx,
    top: (r.top - origin.top) / sy,
    bottom: (r.bottom - origin.top) / sy,
  });
}

/** Cuts overlapping circular bones (avatar stacks, status dots) around the circle in front of them. */
function applyRingBites(entries: { bone: Bone; el: HTMLElement; cs: CSSStyleDeclaration }[]): Bone[] {
  const circles = entries.map((e) => asCircle(e.bone));
  // A much smaller circle beside a larger one in the same parent is a badge on it (an avatar's status dot).
  const badgeOn = (small: number, large: number) => {
    const s = circles[small];
    const l = circles[large];
    return !!s && !!l && s.r < l.r * 0.65 && entries[small].el.parentElement === entries[large].el.parentElement;
  };
  return entries.map((entry, i) => {
    const a = circles[i];
    if (!a) return entry.bone;
    const gap = notchGapOf(entry.cs, entry.bone.width);
    // 1. A badge on this circle cuts it.
    let cutter: Circle | null = null;
    for (let j = i + 1; j < entries.length; j++) {
      const b = circles[j];
      if (!b || !badgeOn(j, i)) continue;
      if (Math.hypot(b.cx - a.cx, b.cy - a.cy) < a.r + b.r + gap) {
        cutter = b;
        break;
      }
    }
    // 2. Otherwise an overlapping earlier circle (e.g. previous avatar in an avatar group) cuts this
    // one, unless this one is a badge sitting in front of it.
    if (!cutter) {
      let bestDist = Infinity;
      for (let j = i - 1; j >= 0; j--) {
        const b = circles[j];
        if (!b || badgeOn(i, j)) continue;
        const d = Math.hypot(b.cx - a.cx, b.cy - a.cy);
        if (d < a.r + b.r + gap && d < bestDist) {
          bestDist = d;
          cutter = b;
        }
      }
    }
    if (!cutter) return entry.bone;
    const geometry = ringBiteGeometry(a, cutter, gap);
    return geometry ? { ...entry.bone, geometry } : entry.bone;
  });
}

/** Measures what `root` holds into bones in `layer`, and returns the elements drawn as blocks. */
export function measureBones(root: HTMLElement, layer: HTMLElement): { bones: Bone[]; covered: HTMLElement[] } {
  const local = toLayer(layer);
  const blockEntries: { bone: Bone; el: HTMLElement; cs: CSSStyleDeclaration }[] = [];
  const covered: HTMLElement[] = [];
  const lines: Line[] = [];
  walk(root, layer, {
    block(el, cs, rect) {
      const r = local(rect);
      const box = layoutBox(el, cs);
      const bone: Bone = {
        x: r.left,
        y: r.top,
        width: r.right - r.left,
        height: r.bottom - r.top,
        radii: blockRadii(el, cs, box),
      };
      blockEntries.push({ bone, el, cs });
      covered.push(el);
    },
    text(node, cs, hits) {
      const fontSize = parseFloat(cs.fontSize) || 16;
      const m = metricsOf(cs);
      const group = textGroup(node.parentElement);
      for (const { raw, visible } of hits) {
        const r = local(raw);
        const v = local(visible);
        let top: number;
        let bottom: number;
        if (!m) {
          const ink = fontSize * 0.72;
          const mid = (r.top + r.bottom) / 2;
          top = mid - ink / 2;
          bottom = mid + ink / 2;
        } else {
          const baseline = r.top + (r.bottom - r.top - (m.ascent + m.descent)) / 2 + m.ascent;
          top = baseline - m.ascender;
          bottom = baseline + m.descender;
        }
        top = Math.max(top, v.top);
        bottom = Math.min(bottom, v.bottom);
        if (bottom - top < 2) continue;
        lines.push({ left: v.left, right: v.right, top, bottom, fontSize, group });
      }
    },
  });
  const blocks = applyRingBites(blockEntries);
  const bars = joinLines(lines).map((l): Bone => {
    const height = l.bottom - l.top;
    const r = height / 2;
    return { x: l.left, y: l.top, width: l.right - l.left, height, radii: [r, r, r, r] };
  });
  return { bones: [...blocks, ...bars], covered };
}

/** The elements that appear on reveal, top edge first: blocks, and the parents of text. */
export function revealPieces(root: HTMLElement, layer: HTMLElement): RevealPiece[] {
  const local = toLayer(layer);
  const pieces = new Map<HTMLElement, RevealPiece>();
  walk(root, layer, {
    block(el, _cs, rect) {
      pieces.set(el, { el, box: local(rect), block: true });
    },
    text(node, _cs, hits) {
      const el = node.parentElement;
      if (!el || pieces.has(el)) return;
      const boxes = hits.map((h) => local(h.visible));
      pieces.set(el, {
        el,
        box: {
          left: Math.min(...boxes.map((b) => b.left)),
          right: Math.max(...boxes.map((b) => b.right)),
          top: Math.min(...boxes.map((b) => b.top)),
          bottom: Math.max(...boxes.map((b) => b.bottom)),
        },
        block: false,
      });
    },
  });
  return [...pieces.values()];
}
