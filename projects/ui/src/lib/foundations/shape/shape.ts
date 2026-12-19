import {
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  InjectionToken,
  input,
  isDevMode,
  type Provider,
} from '@angular/core';

import { isNonZero, nonZeroOr } from '../numeric';
import { type RubyDrawable, RubyShapeAnimator } from './animator';
import { layoutSize } from './box';
import { offsetGeometry, type ShapeGeometry, shapePath } from './geometry';
import { rectShape, type ShapeBox, type ShapeContext, type ShapeKind } from './kinds';
import { drawingKey, lru } from './memo';
import { RUBY_DURATION, RubyMotion } from '../motion/motion';
import { RubySpring } from '../motion/spring';

/** Named kinds, for templates that pick a kind by string. Add them with `provideShapeKinds()`. */
export const RUBY_SHAPE_KINDS = new InjectionToken<Readonly<Record<string, ShapeKind>>>(
  'RUBY_SHAPE_KINDS',
  {
    factory: () => ({ rect: rectShape }),
  },
);

/** Registers named kinds next to the built-in `rect`, e.g. `provideShapeKinds({ notch: notchShape })`. */
export function provideShapeKinds(kinds: Record<string, ShapeKind>): Provider {
  return {
    provide: RUBY_SHAPE_KINDS,
    useFactory: () => ({
      ...inject(RUBY_SHAPE_KINDS, { skipSelf: true, optional: true }),
      rect: rectShape,
      ...kinds,
    }),
  };
}

/** Options for `RubyShape.animateTo()`. */
export interface RubyShapeAnimateOptions {
  /** Base duration in ms at speed ×1 (default RUBY_DURATION.morph); scaled by the global speed. */
  readonly duration?: number;
  /** Legacy option. All shapes ease to their target without overshooting. */
  readonly bounce?: number;
}

type ElementInput = HTMLElement | ElementRef<HTMLElement> | null | undefined;

const SVG = 'http://www.w3.org/2000/svg';
const RADII = [
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomRightRadius',
  'borderBottomLeftRadius',
] as const;
/** The inner shadow's blur and drop, and the room its path keeps around the outlines for them. */
const INSET_ID = 'ruby-shape-inset';
const INSET_BLUR = 2.2;
const INSET_DROP = 1.4;
const INSET_ROOM = 12;
let uid = 0;
/** Lengths measured by `RubyShape.length()`, by their CSS text (vars already substituted). */
const probed = new Map<string, number>();

function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  children: Element[] = [],
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  el.append(...children);
  return el;
}

function svgPart<K extends 'svg' | 'path'>(node: Node | null, tag: K): SVGElementTagNameMap[K] {
  if (!isSvgPart(node, tag)) {
    throw new TypeError(`Expected SVG ${tag}`);
  }
  return node;
}

function isSvgPart<K extends 'svg' | 'path'>(
  node: Node | null,
  tag: K,
): node is SVGElementTagNameMap[K] {
  return node instanceof Element && node.namespaceURI === SVG && node.localName === tag;
}

interface Surface {
  root: SVGSVGElement;
  /** One fill and one edge path per outline, so each outline gets its own gradient box. */
  fills: SVGPathElement[];
  edges: SVGPathElement[];
  /** Paths that take every outline at once. */
  shared: SVGPathElement[];
  /** The inner shadow: everything around the outlines, blurred and clipped back into them. */
  inset: SVGPathElement;
}

/** Share the inset filter and top light once per document or shadow root. */
function shareSurfaceDefs(host: HTMLElement): void {
  const root = host.getRootNode();
  const scope = root instanceof ShadowRoot ? root : host.ownerDocument;
  if (scope.getElementById(INSET_ID)) {
    return;
  }
  const defs = svg(
    'svg',
    {
      class: 'ruby-shape-defs',
      'aria-hidden': 'true',
      focusable: 'false',
      width: '0',
      height: '0',
    },
    [
      svg(
        'filter',
        {
          id: INSET_ID,
          x: '0',
          y: '0',
          width: '1',
          height: '1',
          'color-interpolation-filters': 'sRGB',
        },
        [
          svg('feGaussianBlur', { stdDeviation: `${INSET_BLUR}` }),
          svg('feOffset', { dy: `${INSET_DROP}` }),
        ],
      ),
      // Object bounding box units keep the reflection proportional to the face at any width.
      svg(
        'radialGradient',
        {
          id: 'ruby-shape-shine',
          cx: '0',
          cy: '0',
          r: '.58',
          gradientTransform: 'translate(.5 0) scale(1.12 .9)',
        },
        [
          svg('stop', { offset: '0', 'stop-opacity': '1' }),
          svg('stop', { offset: '.45', 'stop-opacity': '.72' }),
          svg('stop', { offset: '.8', 'stop-opacity': '.16' }),
          svg('stop', { offset: '1', 'stop-opacity': '0' }),
        ],
      ),
    ],
  );
  (root instanceof ShadowRoot ? root : host.ownerDocument.body).append(defs);
}

/** The area around the outlines, as far as the inner shadow's blur reaches. */
function insetPath(outlines: readonly ShapeGeometry[], ds: readonly string[]): string {
  const xs = outlines.flatMap((g) => g.points.map((p) => p[0]));
  const ys = outlines.flatMap((g) => g.points.map((p) => p[1]));
  if (xs.length === 0) {
    return '';
  }
  const x0 = Math.min(...xs) - INSET_ROOM;
  const y0 = Math.min(...ys) - INSET_ROOM;
  return `M${x0} ${y0}H${Math.max(...xs) + INSET_ROOM}V${Math.max(...ys) + INSET_ROOM}H${x0}Z${ds.join('')}`;
}

/**
 * The surface every shape clones: gradient fill, inner shadow, 1px inner ring and an edge
 * highlight/shade stroke. The ids that tie paint to paths are set per clone (see buildSurface).
 * Paint servers and the clip are never drawn themselves, so they sit in the SVG without a `<defs>`:
 * one node less per shape.
 */
function surfaceTemplate(progress: boolean): SVGSVGElement {
  const path = (cls: string, attrs: Record<string, string> = {}) =>
    svg('path', { class: `s-path ${cls}`, ...attrs });
  const paints = [
    svg('linearGradient', { x1: '0', y1: '0', x2: '0', y2: '1' }, [
      svg('stop', { class: 's-top', offset: '0' }),
      svg('stop', { class: 's-body', offset: '.5' }),
      svg('stop', { class: 's-bot', offset: '1' }),
    ]),
    svg('linearGradient', { x1: '0', y1: '0', x2: '0', y2: '1' }, [
      svg('stop', { class: 's-hl', offset: '0' }),
      svg('stop', { class: 's-mid', offset: '.42' }),
      svg('stop', { class: 's-mid', offset: '.58' }),
      svg('stop', { class: 's-shade', offset: '1' }),
    ]),
    svg('clipPath', {}, [path('')]),
  ];
  const lighting = svg('g', {}, [
    path('s-inset', { filter: `url(#${INSET_ID})` }),
    // The reflection can grow inside the clip without stretching the rim.
    svg('rect', { class: 's-shine', width: '100%', height: '100%', display: 'none' }),
    path('s-ring'),
    path('s-edge'),
  ]);
  if (progress) {
    // Progress changes the face color without covering its light, shadow or edge.
    paints.push(
      svg('linearGradient', {}, [
        svg('stop', { offset: '0', 'stop-color': 'var(--s-progress)', 'stop-opacity': '.6' }),
        svg('stop', { offset: '1', 'stop-color': 'var(--s-progress)' }),
      ]),
    );
    lighting.prepend(svg('rect', { class: 's-progress', width: '100%', height: '100%' }));
  }
  return svg('svg', { class: 'ruby-shape', 'aria-hidden': 'true', focusable: 'false' }, [
    ...paints,
    path('s-fill'),
    lighting,
  ]);
}

/** Built once and cloned, since cloning a tree costs a fraction of building it node by node. */
const templates: { plain?: SVGSVGElement; progress?: SVGSVGElement; ring?: SVGSVGElement } = {};

/** A surface of its own: a clone of the template, its paint servers given ids no other shape uses. */
function buildSurface(progress: boolean): Surface {
  const template = progress
    ? (templates.progress ??= surfaceTemplate(true))
    : (templates.plain ??= surfaceTemplate(false));
  const root = svgPart(template.cloneNode(true), 'svg');
  const id = `ruby-sh${++uid}`;
  const [fillPaint, edgePaint, clipPath, progressPaint] = root.children;
  const lighting = root.lastElementChild!;
  const fill = lighting.previousElementSibling!;
  const [inset, , ring, edge] = [...lighting.children].slice(progress ? 1 : 0);
  fillPaint.id = `${id}f`;
  edgePaint.id = `${id}e`;
  clipPath.id = `${id}c`;
  fill.setAttribute('fill', `url(#${id}f)`);
  edge.setAttribute('stroke', `url(#${id}e)`);
  lighting.setAttribute('clip-path', `url(#${id}c)`);
  if (progress) {
    progressPaint.id = `${id}p`;
    lighting.firstElementChild!.setAttribute('fill', `url(#${id}p)`);
  }
  return {
    root,
    fills: [svgPart(fill, 'path')],
    edges: [svgPart(edge, 'path')],
    shared: [svgPart(clipPath.firstElementChild, 'path'), svgPart(ring, 'path')],
    inset: svgPart(inset, 'path'),
  };
}

/** The focus outline, its own SVG so it takes neither the surface's drop shadow nor its clip. */
function buildRing(): SVGSVGElement {
  templates.ring ??= svg(
    'svg',
    { class: 'ruby-shape-ring', 'aria-hidden': 'true', focusable: 'false' },
    [svg('path', { class: 's-path' })],
  );
  return svgPart(templates.ring.cloneNode(true), 'svg');
}

/** What one set of outlines draws: a path per outline, the focus ring and the inner shadow. */
interface Drawing {
  readonly ds: readonly string[];
  readonly ring: string;
  readonly inset: string;
}

/** Drawings by outline, smoothing and ring offset, shared by every shape that draws the same. */
const drawings = lru<Drawing>(256);

/** Matches the number of per-outline paths to the outlines, cloning or removing the extras. */
function syncPaths(paths: SVGPathElement[], ds: readonly string[]): void {
  const count = Math.max(1, ds.length);
  while (paths.length < count) {
    const copy = svgPart(paths[0].cloneNode(), 'path');
    paths[paths.length - 1].after(copy);
    paths.push(copy);
  }
  paths.splice(count).forEach((p) => p.remove());
  paths.forEach((p, i) => p.setAttribute('d', ds[i] ?? ''));
}

const px = (value: string, size: number) =>
  value.endsWith('%') ? (parseFloat(value) / 100) * size : nonZeroOr(parseFloat(value), 0);

/** A numeric custom property, or the fallback when it is unset; 0 is a value, not unset. */
const cssNumber = (cs: CSSStyleDeclaration, name: string, fallback: number) => {
  const value = parseFloat(cs.getPropertyValue(name));
  return Number.isNaN(value) ? fallback : value;
};

const element = (t: ElementInput) => (t instanceof ElementRef ? t.nativeElement : (t ?? null));

/**
 * Draws the element's surface as an SVG path with G2 corners, behind its content.
 *
 *   <div rubyShape rubyLayer="1">…</div>                                   rounded rect
 *   <div [rubyShape]="notch" [rubyShapeTarget]="cornerButton" rubyLayer="1"> card notched around a button
 *   <div [rubyShape]="group" [rubyShapeTargets]="items" rubyLayer="1">      items joined into one surface
 *
 * Reads `border-*-radius` and `--smooth` from CSS. Paint comes from the `--s-*` variables (see
 * `rubyLayer`), so states and themes stay CSS. Sets `data-shaped` once drawn; before that the element
 * keeps a plain CSS background as the fallback. Redraws on resize of the element or its targets,
 * batched with every other shape that resized in the same frame.
 * While something moves without resizing, drive redraws through `RubyShapeAnimator`, or animate the
 * kind's lengths with `animateTo()`.
 */
@Directive({
  selector: '[rubyShape]',
  exportAs: 'rubyShape',
  host: { 'data-shape': '' },
})
export class RubyShape implements RubyDrawable {
  /** A kind function (tree-shakable) or a name registered with `provideShapeKinds()`. Empty = rect. */
  readonly kind = input<ShapeKind | string | null | undefined>('', { alias: 'rubyShape' });
  /** The element the kind measures: the corner button, the active tab, the badge. */
  readonly target = input<ElementInput>(null, { alias: 'rubyShapeTarget' });
  /** The elements a group or bridge kind joins, in order. */
  readonly targets = input<readonly ElementInput[]>([], { alias: 'rubyShapeTargets' });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly kinds = inject(RUBY_SHAPE_KINDS);
  private readonly animator = inject(RubyShapeAnimator);
  private readonly motion = inject(RubyMotion);
  /**
   * Inserted right after the first render, before the page is first styled: inserting it later,
   * into a styled element, restyles the element's other children and its :has() ancestors.
   */
  private surface: Surface | null = null;
  private ring: SVGSVGElement | null = null;
  private readonly observed = new Set<HTMLElement>();
  /** The outlines last drawn, and the paths they drew. */
  private drawn = '';
  private paths = '';
  /** Until the first draw, which the resize batch does, so a page of new shapes costs one layout. */
  private pending = true;

  /** Lengths set from JS; they win over the CSS value of the same name. */
  private readonly vars = new Map<string, number>();
  /** The value each length had at the last draw, so an animation can start from it. */
  private readonly resolved = new Map<string, number>();
  private readonly springs = new Map<string, RubySpring>();
  private readonly settle: Array<() => void> = [];
  private animating = false;
  private stopVars: (() => void) | null = null;

  constructor() {
    afterNextRender(() => {
      this.ring = buildRing();
      this.surface = buildSurface(this.host.hasAttribute('data-shape-progress'));
      shareSurfaceDefs(this.host);
      this.host.prepend(this.surface.root, this.ring);
      this.host.setAttribute('data-shaped', '');
      this.animator.observe(this.host, this);
      this.observeTargets();
    });
    afterRenderEffect(() => {
      this.kind();
      this.target();
      this.targets();
      this.observeTargets();
      if (!this.pending) {
        this.redraw();
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.stopVars?.();
      this.settle.splice(0).forEach((resolve) => resolve());
      this.animator.unobserve(this.host, this);
      this.observed.forEach((el) => this.animator.unobserve(el, this));
      this.surface?.root.remove();
      this.ring?.remove();
      this.host.removeAttribute('data-shaped');
    });
  }

  /** Draws again now. Call it when something the kind depends on moved without resizing. */
  redraw(): void {
    this.measure()?.();
  }

  /**
   * Reads everything the kind needs and returns the writes that draw it, so a batch of shapes can
   * measure first and paint after (see RubyShapeAnimator). `redraw()` does both at once.
   */
  measure(): (() => void) | null {
    const surface = this.surface;
    const ring = this.ring;
    if (!surface || !ring) {
      return null;
    }
    this.pending = false;
    const cs = getComputedStyle(this.host);
    const [W, H] = layoutSize(this.host, cs);
    if (!isNonZero(W) || !isNonZero(H)) {
      return null;
    }
    const smooth = Math.min(1, Math.max(0, cssNumber(cs, '--smooth', 0)));
    const result = this.resolveKind()(this.context(W, H, cs, smooth));
    let outlines: readonly ShapeGeometry[] = [];
    if (result) {
      outlines = 'points' in result ? [result] : result;
    }
    const ringOffset = cssNumber(cs, '--focus-offset', 1) + cssNumber(cs, '--focus-width', 2) / 2;
    // The SVGs are sized by CSS and have no viewBox, so a redraw only writes paths.
    const key = drawingKey(outlines, smooth, ringOffset);
    if (key === this.drawn) {
      return null;
    }
    const {
      ds,
      ring: ringD,
      inset: insetD,
    } = drawings(key, () => {
      const each = outlines.map((g) => shapePath(g, smooth));
      return {
        ds: each,
        ring: outlines.map((g) => shapePath(offsetGeometry(g, ringOffset), smooth)).join(''),
        inset: insetPath(outlines, each),
      };
    });
    // Outlines that moved less than the paths' rounding draw the same paths: nothing to write.
    const paths = `${ringOffset} ${ds.join('')}`;
    if (paths === this.paths) {
      this.drawn = key;
      return null;
    }
    return () => {
      this.drawn = key;
      this.paths = paths;
      syncPaths(surface.fills, ds);
      syncPaths(surface.edges, ds);
      const all = ds.join('');
      surface.shared.forEach((p) => p.setAttribute('d', all));
      surface.inset.setAttribute('d', insetD);
      ring.firstElementChild!.setAttribute('d', ringD);
    };
  }

  /**
   * Sets lengths the kind reads (`--neck`, `--notch-gap`…) from JS, overriding CSS; null clears
   * one. Redraws in the next frame's batch.
   */
  setVars(vars: Readonly<Record<string, number | null>>): void {
    Object.entries(vars).forEach(([name, value]) => {
      this.springs.delete(name);
      if (value === null) {
        this.vars.delete(name);
      } else {
        this.vars.set(name, value);
      }
    });
    this.animator.queue(this);
  }

  /**
   * Animates lengths the kind reads to new values, redrawing every frame in the shared batch. Starts
   * from the current value (JS or CSS) on each change of target. Resolves when
   * every length has settled. At Instant it jumps.
   *
   *   shape.animateTo({ '--neck': 0 });          // the bridge pinches off
   */
  animateTo(
    vars: Readonly<Record<string, number>>,
    options: RubyShapeAnimateOptions = {},
  ): Promise<void> {
    const now = performance.now();
    const duration = this.motion.ms(options.duration ?? RUBY_DURATION.morph);
    Object.entries(vars).forEach(([name, value]) => {
      const from = this.vars.get(name) ?? this.resolved.get(name) ?? value;
      const spring = this.springs.get(name) ?? new RubySpring(from);
      spring.to(value, duration, now);
      this.springs.set(name, spring);
    });
    const done = new Promise<void>((resolve) => this.settle.push(resolve));
    if (this.animating) {
      return done;
    }
    this.animating = true;
    this.stopVars = this.animator.drive(
      (t) => {
        this.springs.forEach((spring, name) => {
          this.vars.set(name, spring.at(t));
          if (spring.settled(t)) {
            this.springs.delete(name);
          }
        });
        if (this.springs.size > 0) {
          return true;
        }
        this.animating = false;
        this.settle.splice(0).forEach((resolve) => resolve());
        return false;
      },
      () => [this],
    );
    return done;
  }

  private targetEls(): HTMLElement[] {
    return [this.target(), ...this.targets()].map(element).filter((el): el is HTMLElement => !!el);
  }

  private observeTargets(): void {
    if (!this.surface) {
      return;
    }
    const now = new Set(this.targetEls());
    this.observed.forEach((el) => {
      if (now.has(el)) {
        return;
      }
      this.animator.unobserve(el, this);
      this.observed.delete(el);
    });
    now.forEach((el) => {
      if (this.observed.has(el)) {
        return;
      }
      this.animator.observe(el, this);
      this.observed.add(el);
    });
  }

  private resolveKind(): ShapeKind {
    const kind = this.kind();
    if (typeof kind === 'function') {
      return kind;
    }
    if (kind === null || kind === undefined || kind === '') {
      return rectShape;
    }
    const named = Object.hasOwn(this.kinds, kind) ? this.kinds[kind] : undefined;
    if (!named && isDevMode()) {
      // oxlint-disable-next-line no-console -- Warn library consumers about invalid configuration only in Angular development mode.
      console.warn(
        `rubyShape: unknown kind "${kind}", drawing rect. Register it with provideShapeKinds().`,
      );
    }
    return named ?? rectShape;
  }

  private context(W: number, H: number, cs: CSSStyleDeclaration, smooth: number): ShapeContext {
    const [tl, tr, br, bl] = RADII.map((k) => px(cs[k].split(' ')[0], Math.min(W, H)));
    const parts = this.targets().map(element);
    const measured = parts.some(Boolean) || element(this.target()) ? this.measurer(W) : null;
    return {
      width: W,
      height: H,
      radii: [tl, tr, br, bl],
      smooth,
      target: measured?.(element(this.target())) ?? null,
      targets: parts.map((el) => measured?.(el) ?? null).filter((b): b is ShapeBox => !!b),
      length: (name, fallback) => {
        const value = this.vars.get(name) ?? this.length(cs, name, fallback);
        this.resolved.set(name, value);
        return value;
      },
    };
  }

  /**
   * Measures elements relative to the host, divided by the host's live scale so transforms don't
   * skew them.
   */
  private measurer(W: number): (el: HTMLElement | null) => ShapeBox | null {
    const box = this.host.getBoundingClientRect();
    const k = nonZeroOr(box.width / W, 1);
    return (el) => {
      if (!el || !el.isConnected) {
        return null;
      }
      const t = el.getBoundingClientRect();
      const width = t.width / k;
      const height = t.height / k;
      const radius = Math.min(
        px(getComputedStyle(el).borderTopLeftRadius.split(' ')[0], Math.min(width, height)),
        width / 2,
        height / 2,
      );
      return { x: (t.left - box.left) / k, y: (t.top - box.top) / k, width, height, radius };
    };
  }

  /**
   * A length custom property; plain px values are parsed, anything else (min(), calc()) is measured
   * once per CSS text. Measuring writes to the DOM, so uncached it would cost a layout per shape
   * per frame in the middle of a batch's reads.
   */
  private length(cs: CSSStyleDeclaration, name: string, fallback: number): number {
    const raw = cs.getPropertyValue(name).trim();
    if (raw === '') {
      return fallback;
    }
    if (/^-?[\d.]+px$/.test(raw)) {
      return parseFloat(raw);
    }
    const known = probed.get(raw);
    if (known !== undefined) {
      return known;
    }
    const probe = document.createElement('i');
    probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;height:0;width:var(${name}, ${fallback}px)`;
    this.host.append(probe);
    // The used width, not offsetWidth, which rounds a 3.84px shoulder to 4.
    const value = nonZeroOr(parseFloat(getComputedStyle(probe).width), 0);
    probe.remove();
    // Only texts in px mean the same on every element; em, % and viewport units are measured each time.
    if (!/\d(?!px)[a-z%]/i.test(raw)) {
      if (probed.size >= 256) {
        probed.clear();
      }
      probed.set(raw, value);
    }
    return value;
  }
}
