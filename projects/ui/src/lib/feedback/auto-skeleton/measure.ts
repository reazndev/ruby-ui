/*
 * Reads real content into skeleton bones. Framework-free.
 *
 * Every line of text becomes a bar from the font's ascender to its descender; media, form controls
 * and small painted boxes holding at most one label (buttons, chips, badges, avatars) become one
 * block each, with their own corners. Larger painted boxes (cards, tiles) keep their paint and are
 * read inside. Rects are relative to the layer the bones are drawn in.
 */

/** One bone, in the layer's own (unscaled) pixels. Radii: top-left, top-right, bottom-right, bottom-left. */
export interface Bone {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radii: readonly [number, number, number, number];
}

/** An element that appears when the content is revealed: a block, or the parent of a line of text. */
export interface RevealPiece {
  readonly el: HTMLElement;
  /** Its top edge in the layer, which orders the reveal top to bottom. */
  readonly y: number;
  readonly block: boolean;
}

/** Attribute that leaves an element and everything in it as it is while loading. */
export const SKIP_ATTR = 'ruSkeletonSkip';
/** Attribute that draws an element as one bone; a value sets its corner radius (`50%`, `6px`). */
export const BONE_ATTR = 'ruBone';
/** Set on elements drawn as one block while loading, so CSS can hide their own paint. */
export const COVERED_ATTR = 'data-ru-bone';

const MEDIA = new Set(['img', 'svg', 'video', 'canvas', 'picture', 'iframe', 'object', 'ru-icon']);
const CONTROLS = new Set(['input', 'textarea', 'select', 'progress', 'meter']);
/** Table parts are always read inside: a painted header cell is a cell, not a control. */
const TABLE_PARTS = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td']);
/** The shape engine's paint and focus ring: part of their parent's surface, never content. */
const PAINT_LAYERS = new Set(['ru-shape', 'ru-shape-ring']);
/** A painted box holding one label is a control up to this height; taller, it is a tile to read inside. */
const CONTROL_MAX_HEIGHT = 64;
/** Icons up to this size get round bones; a bare glyph has no corners of its own. */
const ICON_MAX = 32;
/** Pieces of text closer than this (× font size) on one line are one label and one bar. */
const SAME_LABEL_GAP = 0.5;

type Rect = { left: number; top: number; right: number; bottom: number };

interface Metrics {
  ascent: number;
  descent: number;
  ascender: number;
  descender: number;
}

let context: CanvasRenderingContext2D | null | undefined;
const fontMetrics = new Map<string, Metrics | null>();

/** The font's box and its ink above and below the baseline, measured once per font. */
function metricsOf(font: string): Metrics | null {
  if (!fontMetrics.has(font)) {
    context ??= document.createElement('canvas').getContext('2d');
    if (!context) return null;
    context.font = font;
    const box = context.measureText('Hg');
    fontMetrics.set(font, {
      ascent: box.fontBoundingBoxAscent,
      descent: box.fontBoundingBoxDescent,
      ascender: context.measureText('Hdlk').actualBoundingBoxAscent,
      descender: context.measureText('gjpy').actualBoundingBoxDescent,
    });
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
    for (const r of textRects(node as Text, range)) {
      if (!label) {
        label = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
        continue;
      }
      const sameLine = Math.min(label.bottom, r.bottom) - Math.max(label.top, r.top) >= Math.min(label.bottom - label.top, r.height) / 2;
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

/** Corners for a block: the `ruBone` value, its own radius, a clipping parent's of the same size, or round for an icon. */
function blockRadii(el: Element, cs: CSSStyleDeclaration, rect: DOMRect): [number, number, number, number] {
  const side = Math.min(rect.width, rect.height);
  const asked = el.getAttribute(BONE_ATTR);
  if (asked) {
    const r = Math.min(px(asked, side), side / 2);
    return [r, r, r, r];
  }
  const own = radiiOf(cs, rect.width, rect.height);
  if (own.some(Boolean) || !MEDIA.has(tagOf(el))) return own;
  const parent = el.parentElement;
  if (parent) {
    const box = parent.getBoundingClientRect();
    const pcs = getComputedStyle(parent);
    if (Math.abs(box.width - rect.width) < 1 && Math.abs(box.height - rect.height) < 1 && pcs.overflow !== 'visible') {
      return radiiOf(pcs, rect.width, rect.height);
    }
  }
  return side <= ICON_MAX ? [side / 2, side / 2, side / 2, side / 2] : own;
}

function intersect(a: Rect, b: Rect | null): Rect | null {
  if (!b) return a;
  const r = { left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) };
  return r.right - r.left >= 1 && r.bottom - r.top >= 1 ? r : null;
}

interface Line extends Rect {
  fontSize: number;
}

/** Joins pieces of text on one line that sit close together into one bar. */
function joinLines(lines: Line[]): Line[] {
  const sorted = [...lines].sort((a, b) => a.left - b.left);
  const bars: Line[] = [];
  for (const line of sorted) {
    const bar = bars.find(
      (b) =>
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

interface Visitor {
  block(el: HTMLElement, cs: CSSStyleDeclaration, rect: Rect): void;
  text(node: Text, cs: CSSStyleDeclaration, rects: Rect[]): void;
}

/** Walks the content the way the skeleton reads it, calling back for each block and each run of text. */
function walk(root: HTMLElement, layer: Element, visitor: Visitor): void {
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
        const rects = textRects(node as Text, range)
          .map((r) => intersect(r, clip))
          .filter((r): r is Rect => !!r);
        if (rects.length) visitor.text(node as Text, getComputedStyle(parent), rects);
        continue;
      }
      if (!(node instanceof HTMLElement || node instanceof SVGElement) || node === layer) continue;
      const el = node as HTMLElement;
      if (el.hasAttribute(SKIP_ATTR) || isPaintLayer(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || (cs.visibility !== 'visible' && !el.hasAttribute(COVERED_ATTR))) continue;
      if (cs.display === 'contents') {
        visit(el, clip);
        continue;
      }
      const rect = el.getBoundingClientRect();
      const clips = cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
      // Visually hidden text, for screen readers only.
      if (clips && (rect.width <= 1 || rect.height <= 1)) continue;
      if (isBlock(el, cs, rect)) {
        const visible = intersect(rect, clip);
        if (visible && rect.width >= 1 && rect.height >= 1) visitor.block(el, cs, visible);
        continue;
      }
      const inner = clips ? intersect(rect, clip) : clip;
      // Clipped away entirely: nothing inside shows.
      if (clips && !inner) continue;
      visit(el, inner);
    }
  };
  const cs = getComputedStyle(root);
  if (isBlock(root, cs, root.getBoundingClientRect())) visitor.block(root, cs, root.getBoundingClientRect());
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

/** Measures what `root` holds into bones in `layer`, and returns the elements drawn as blocks. */
export function measureBones(root: HTMLElement, layer: HTMLElement): { bones: Bone[]; covered: HTMLElement[] } {
  const local = toLayer(layer);
  const blocks: Bone[] = [];
  const covered: HTMLElement[] = [];
  const lines: Line[] = [];
  walk(root, layer, {
    block(el, cs, rect) {
      const r = local(rect);
      const box = el.getBoundingClientRect();
      blocks.push({ x: r.left, y: r.top, width: r.right - r.left, height: r.bottom - r.top, radii: blockRadii(el, cs, box) });
      covered.push(el);
    },
    text(_node, cs, rects) {
      const fontSize = parseFloat(cs.fontSize) || 16;
      const m = metricsOf(cs.font);
      for (const rect of rects) {
        const r = local(rect);
        if (!m) {
          lines.push({ ...r, top: r.top + fontSize * 0.2, bottom: r.bottom - fontSize * 0.2, fontSize });
          continue;
        }
        const baseline = r.top + (r.bottom - r.top - (m.ascent + m.descent)) / 2 + m.ascent;
        lines.push({ ...r, top: baseline - m.ascender, bottom: baseline + m.descender, fontSize });
      }
    },
  });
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
      pieces.set(el, { el, y: local(rect).top, block: true });
    },
    text(node, _cs, rects) {
      const el = node.parentElement;
      if (!el || pieces.has(el)) return;
      pieces.set(el, { el, y: Math.min(...rects.map((r) => local(r).top)), block: false });
    },
  });
  return [...pieces.values()];
}
