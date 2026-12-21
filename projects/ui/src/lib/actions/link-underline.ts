import type { DestroyRef } from '@angular/core';

import { listen } from '../foundations/dom';
import { fontSpec } from '../foundations/layout/font';
import { rubySizes } from '../foundations/layout/sizes';

const resolution = 4;
const cap = 0.75;
const gap = 1.25;
let probe: CanvasRenderingContext2D | null | undefined;

// Sample only the ink below the baseline. For example, the stem of a p needs a
// gap, but the line can continue beneath its bowl.
function ink(
  ctx: CanvasRenderingContext2D,
  glyph: string,
  size: number,
  depth: number,
): [number, number] | null {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.fillText(glyph, size, cap - depth);
  const data = ctx.getImageData(0, 0, width, height).data;
  let left = width;
  let right = 0;
  for (let i = 0; i < width * height; i++) {
    if (data[i * 4 + 3] < 32) {
      continue;
    }
    left = Math.min(left, i % width);
    right = Math.max(right, (i % width) + 1);
  }
  return left < right ? [left / resolution - size, right / resolution - size] : null;
}

function measureFont(style: CSSStyleDeclaration, size: number) {
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!probe) {
    return null;
  }
  const ctx = probe;
  const width = Math.ceil(size * resolution * 3);
  if (ctx.canvas.width !== width) {
    ctx.canvas.width = width;
  }
  if (ctx.canvas.height !== 2 * cap * resolution) {
    ctx.canvas.height = 2 * cap * resolution;
  }
  ctx.setTransform(resolution, 0, 0, resolution, 0, 0);
  ctx.font = fontSpec(style);
  const metrics = ctx.measureText('Hg');
  const baseline = (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
  if (!Number.isFinite(baseline)) {
    return null;
  }
  return { ctx, baseline };
}

interface UnderlineRow {
  start: number;
  end: number;
  y: number;
  gaps: Array<[number, number]>;
}

function underline(label: HTMLElement, svg: SVGSVGElement): string {
  const origin = svg.getBoundingClientRect();
  if (origin.width === 0 || origin.height === 0) {
    return '';
  }
  const style = getComputedStyle(label);
  const size = parseFloat(style.fontSize);
  const depth = size * 0.15;
  const sx = size / origin.width;
  const sy = size / origin.height;
  const measured = measureFont(style, size);
  if (!measured) {
    return '';
  }
  const { ctx, baseline } = measured;
  const lines = [...label.getClientRects()].map((rect): UnderlineRow => ({
    start: (rect.left - origin.left) * sx,
    end: (rect.right - origin.left) * sx,
    y: (rect.top + rect.height / 2 - origin.top) * sy + baseline + depth,
    gaps: [],
  }));
  const range = document.createRange();
  const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
  const cuts = new Map<string, [number, number] | null>();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    let offset = 0;
    for (const glyph of node.nodeValue ?? '') {
      const start = offset;
      offset += glyph.length;
      if (!cuts.has(glyph)) {
        cuts.set(
          glyph,
          ctx.measureText(glyph).actualBoundingBoxDescent > 0 ? ink(ctx, glyph, size, depth) : null,
        );
      }
      const cut = cuts.get(glyph);
      if (!cut) {
        continue;
      }
      range.setStart(node, start);
      range.setEnd(node, offset);
      const box = range.getBoundingClientRect();
      const x = (box.left - origin.left) * sx;
      const y = (box.top + box.height / 2 - origin.top) * sy + baseline;
      const line = lines.find((l) => Math.abs(l.y - y) < size / 2 && x >= l.start - 1 && x < l.end);
      line?.gaps.push([x + cut[0], x + cut[1]]);
    }
  }
  return lines.map(({ start, end, y, gaps }) => segments(start, end, y, gaps)).join('');
}

export function segments(
  leftEdge: number,
  end: number,
  y: number,
  gaps: Array<[number, number]>,
): string {
  let start = leftEdge;
  const draw = (until: number) =>
    until - start > 2 * cap ? `M${start + cap} ${y}H${until - cap}` : '';
  let path = '';
  for (const [left, right] of gaps.sort(([a], [b]) => a - b)) {
    path += draw(Math.min(end, left - gap));
    start = Math.max(start, right + gap);
  }
  return path + draw(end);
}

/** Where each line of the label starts and ends, relative to its first line. */
function rows(label: HTMLElement): string {
  const rects = [...label.getClientRects()];
  return rects
    .map((r) => [r.left - rects[0].left, r.top - rects[0].top, r.width].map(Math.round).join())
    .join(' ');
}

export function watchUnderline(
  label: HTMLElement,
  line: SVGPathElement,
  destroyRef: DestroyRef,
): void {
  if (typeof ResizeObserver === 'undefined') {
    return;
  }
  const svg = line.ownerSVGElement!;
  let drawnRows = '';
  const measure = () => {
    drawnRows = rows(label);
    const d = underline(label, svg);
    return () => (d !== '' ? line.setAttribute('d', d) : line.removeAttribute('d'));
  };
  // Inline boxes do not report resizes. Watch the wrapping container and the 1em SVG.
  const container = label.closest('a')!.parentElement!;
  const refresh = () => rubySizes.schedule(measure);
  // Text before the link can move its line breaks without resizing anything.
  const rewrap = () => (rows(label) === drawnRows ? undefined : measure());
  const nearby = new MutationObserver(() => rubySizes.schedule(rewrap));
  nearby.observe(container, { childList: true, characterData: true, subtree: true });
  const changes = new MutationObserver(refresh);
  changes.observe(label, { childList: true, characterData: true, subtree: true });
  if (typeof document.fonts !== 'undefined') {
    listen(document.fonts, 'loadingdone', refresh, { destroyRef });
  }
  rubySizes.observe(container, measure);
  rubySizes.observe(svg, measure);
  destroyRef.onDestroy(() => {
    changes.disconnect();
    nearby.disconnect();
    rubySizes.unobserve(container, measure);
    rubySizes.unobserve(svg, measure);
    rubySizes.cancel(measure);
    rubySizes.cancel(rewrap);
  });
}
