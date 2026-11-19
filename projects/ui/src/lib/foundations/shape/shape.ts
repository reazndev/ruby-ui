import {
  DestroyRef,
  Directive,
  ElementRef,
  InjectionToken,
  Provider,
  afterNextRender,
  afterRenderEffect,
  inject,
  input,
  isDevMode,
} from '@angular/core';
import { offsetGeometry, shapePath } from './geometry';
import { ShapeBox, ShapeContext, ShapeKind, rectShape } from './kinds';

/** Named kinds, for templates that pick a kind by string. Add them with `provideShapeKinds()`. */
export const RU_SHAPE_KINDS = new InjectionToken<Readonly<Record<string, ShapeKind>>>('RU_SHAPE_KINDS', {
  factory: () => ({ rect: rectShape }),
});

/** Registers named kinds next to the built-in `rect`, e.g. `provideShapeKinds({ notch: notchShape })`. */
export function provideShapeKinds(kinds: Record<string, ShapeKind>): Provider {
  return {
    provide: RU_SHAPE_KINDS,
    useFactory: () => ({ ...inject(RU_SHAPE_KINDS, { skipSelf: true, optional: true }), rect: rectShape, ...kinds }),
  };
}

const SVG = 'http://www.w3.org/2000/svg';
const RADII = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'] as const;
let uid = 0;

function svg(tag: string, attrs: Record<string, string> = {}, children: Element[] = []): SVGElement {
  const el = document.createElementNS(SVG, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  el.append(...children);
  return el;
}

/** The surface: gradient fill, inner shadow, 1px inner ring and an edge highlight/shade stroke. */
function buildSurface(): SVGElement {
  const id = `ru-sh${++uid}`;
  const path = (cls: string, attrs: Record<string, string> = {}) => svg('path', { class: `s-path ${cls}`, ...attrs });
  return svg('svg', { class: 'ru-shape', 'aria-hidden': 'true', focusable: 'false' }, [
    svg('defs', {}, [
      svg('linearGradient', { id: `${id}f`, x1: '0', y1: '0', x2: '0', y2: '1' }, [
        svg('stop', { class: 's-top', offset: '0' }),
        svg('stop', { class: 's-bot', offset: '1' }),
      ]),
      svg('linearGradient', { id: `${id}e`, x1: '0', y1: '0', x2: '0', y2: '1' }, [
        svg('stop', { class: 's-hl', offset: '0' }),
        svg('stop', { class: 's-mid', offset: '.42' }),
        svg('stop', { class: 's-mid', offset: '.58' }),
        svg('stop', { class: 's-shade', offset: '1' }),
      ]),
      svg('clipPath', { id: `${id}c` }, [path('')]),
      svg('filter', { id: `${id}i`, x: '-50%', y: '-50%', width: '200%', height: '200%', 'color-interpolation-filters': 'sRGB' }, [
        svg('feFlood', { class: 's-inset-flood', result: 'c' }),
        svg('feComposite', { in: 'c', in2: 'SourceAlpha', operator: 'out', result: 'o' }),
        svg('feGaussianBlur', { in: 'o', stdDeviation: '2.2', result: 'b' }),
        svg('feOffset', { in: 'b', dy: '1.4', result: 'ob' }),
        svg('feComposite', { in: 'ob', in2: 'SourceAlpha', operator: 'in' }),
      ]),
    ]),
    path('s-fill', { fill: `url(#${id}f)` }),
    path('s-inset', { filter: `url(#${id}i)` }),
    svg('g', { 'clip-path': `url(#${id}c)` }, [path('s-ring'), path('s-edge', { stroke: `url(#${id}e)` })]),
  ]);
}

const px = (value: string, size: number) =>
  value.endsWith('%') ? (parseFloat(value) / 100) * size : parseFloat(value) || 0;

/**
 * Draws the element's surface as an SVG path with G2 corners, behind its content.
 *
 *   <div ruShape ruLayer="1">…</div>                                   rounded rect
 *   <div [ruShape]="notch" [ruShapeTarget]="cornerButton" ruLayer="1"> card notched around a button
 *
 * Reads `border-*-radius` and `--smooth` from CSS. Paint comes from the `--s-*` variables (see
 * `ruLayer`), so states and themes stay CSS. Sets `data-shaped` once drawn; before that the element
 * keeps a plain CSS background as the fallback. Redraws on resize of the element or the target.
 */
@Directive({
  selector: '[ruShape]',
  exportAs: 'ruShape',
  host: { 'data-shape': '' },
})
export class RuShape {
  /** A kind function (tree-shakable) or a name registered with `provideShapeKinds()`. Empty = rect. */
  readonly kind = input<ShapeKind | string | null | undefined>('', { alias: 'ruShape' });
  /** The element the kind measures: the corner button, the active tab, the badge. */
  readonly target = input<HTMLElement | ElementRef<HTMLElement> | null | undefined>(null, { alias: 'ruShapeTarget' });

  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly kinds = inject(RU_SHAPE_KINDS);
  private surface: SVGElement | null = null;
  private ring: SVGElement | null = null;
  private observer: ResizeObserver | null = null;
  private observed: HTMLElement | null = null;

  constructor() {
    afterNextRender(() => {
      this.ring = svg('svg', { class: 'ru-shape-ring', 'aria-hidden': 'true', focusable: 'false' }, [
        svg('path', { class: 's-path' }),
      ]);
      this.surface = buildSurface();
      this.host.prepend(this.surface, this.ring);
      this.host.setAttribute('data-shaped', '');
      this.observer = new ResizeObserver(() => this.redraw());
      this.observer.observe(this.host);
      this.observeTarget();
      this.redraw();
    });
    afterRenderEffect(() => {
      this.kind();
      this.target();
      this.observeTarget();
      this.redraw();
    });
    inject(DestroyRef).onDestroy(() => {
      this.observer?.disconnect();
      this.surface?.remove();
      this.ring?.remove();
      this.host.removeAttribute('data-shaped');
    });
  }

  /** Draws again now. Call it when something the kind depends on moved without resizing. */
  redraw(): void {
    if (!this.surface || !this.ring) return;
    const W = this.host.offsetWidth;
    const H = this.host.offsetHeight;
    if (!W || !H) return;
    const cs = getComputedStyle(this.host);
    const geometry = this.resolveKind()(this.context(W, H, cs));
    const smooth = Math.min(1, Math.max(0, parseFloat(cs.getPropertyValue('--smooth')) || 0));
    const d = geometry ? shapePath(geometry, smooth) : '';
    const ringOffset = (parseFloat(cs.getPropertyValue('--focus-offset')) || 2) + (parseFloat(cs.getPropertyValue('--focus-width')) || 2) / 2;
    const ringD = geometry ? shapePath(offsetGeometry(geometry, ringOffset), smooth) : '';
    [this.surface, this.ring].forEach((el) => {
      el.setAttribute('width', `${W}`);
      el.setAttribute('height', `${H}`);
      el.setAttribute('viewBox', `0 0 ${W} ${H}`);
    });
    this.surface.querySelectorAll('.s-path').forEach((p) => p.setAttribute('d', d));
    this.ring.firstElementChild!.setAttribute('d', ringD);
  }

  private targetEl(): HTMLElement | null {
    const t = this.target();
    return t instanceof ElementRef ? t.nativeElement : (t ?? null);
  }

  private observeTarget(): void {
    const el = this.targetEl();
    if (!this.observer || el === this.observed) return;
    if (this.observed) this.observer.unobserve(this.observed);
    if (el) this.observer.observe(el);
    this.observed = el;
  }

  private resolveKind(): ShapeKind {
    const kind = this.kind();
    if (typeof kind === 'function') return kind;
    if (!kind) return rectShape;
    const named = this.kinds[kind];
    if (!named && isDevMode()) console.warn(`ruShape: unknown kind "${kind}", drawing rect. Register it with provideShapeKinds().`);
    return named ?? rectShape;
  }

  private context(W: number, H: number, cs: CSSStyleDeclaration): ShapeContext {
    const [tl, tr, br, bl] = RADII.map((k) => px(cs[k].split(' ')[0], Math.min(W, H)));
    return {
      width: W,
      height: H,
      radii: [tl, tr, br, bl],
      target: this.measureTarget(W),
      length: (name, fallback) => this.length(cs, name, fallback),
    };
  }

  /** The target's box relative to the host, divided by the host's live scale so transforms don't skew it. */
  private measureTarget(W: number): ShapeBox | null {
    const el = this.targetEl();
    if (!el || !el.isConnected) return null;
    const box = this.host.getBoundingClientRect();
    const t = el.getBoundingClientRect();
    const k = box.width / W || 1;
    const width = t.width / k;
    const height = t.height / k;
    const radius = Math.min(px(getComputedStyle(el).borderTopLeftRadius.split(' ')[0], Math.min(width, height)), width / 2, height / 2);
    return { x: (t.left - box.left) / k, y: (t.top - box.top) / k, width, height, radius };
  }

  /** A length custom property; plain px values are parsed, anything else (min(), calc()) is measured. */
  private length(cs: CSSStyleDeclaration, name: string, fallback: number): number {
    const raw = cs.getPropertyValue(name).trim();
    if (!raw) return fallback;
    if (/^-?[\d.]+px$/.test(raw)) return parseFloat(raw);
    const probe = document.createElement('i');
    probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;height:0;width:var(${name}, ${fallback}px)`;
    this.host.append(probe);
    const value = probe.offsetWidth;
    probe.remove();
    return value;
  }
}
