import { cancelAnimations } from '../foundations/dom';
import { RUBY_EASE } from '../foundations/motion/easing';
import { motionBlurFilter } from '../foundations/motion/effects';
import { nonZeroOr } from '../foundations/numeric';
import { layoutSize } from '../foundations/shape/box';
import { shapePath } from '../foundations/shape/geometry';
import { fadeGradient, RUBY_SCROLL_FADE } from '../layout/scroll-metrics';

export type SurfaceTiming = KeyframeAnimationOptions & { duration: number };

export function openTiming(duration: number): SurfaceTiming {
  return { duration, easing: RUBY_EASE.out, fill: 'backwards' };
}

// Reverse a live entrance in place. Once open, measure again because the panel may
// have flipped, resized or glided to a different trigger.
export function closeSurface(
  growth: Animation[],
  duration: number,
  measure: (timing: SurfaceTiming) => Animation[],
): Animation[] {
  if (growth[0]?.playState === 'running') {
    reverseSurface(growth, duration);
    return growth;
  }
  // A panel still easing to a new content height would be measured mid-way.
  cancelAnimations(growth.filter((animation) => animation.playState === 'running'));
  // Start at full size before any layout reads. A gentler curve spreads the
  // change in height across the return instead of rushing through the middle.
  return measure({ duration, direction: 'reverse', easing: 'ease-in-out', fill: 'forwards' });
}

export function reverseSurface(growth: Animation[], duration: number): void {
  // Keep the current frame and use the new direction's speed for the remaining distance.
  for (const animation of growth) {
    const original = animation.effect?.getTiming().duration;
    if (typeof original === 'number' && duration > 0) {
      animation.updatePlaybackRate(Math.sign(animation.playbackRate) * (original / duration));
    }
    animation.reverse();
  }
}

// Computed CSS rounds fractional sizes. Writing 119.031px back to a 119.03125px
// panel can lose a layout unit. Keep the exact box unless a transform scaled it.
function restingSize(
  element: HTMLElement,
  rect = element.getBoundingClientRect(),
): [number, number] {
  const [width, height] = layoutSize(element);
  const exact = (layout: number, drawn: number) =>
    Math.abs(layout - drawn) < 0.01 ? drawn : layout;
  return [exact(width, rect.width), exact(height, rect.height)];
}

export function growFloat(trigger: Element, host: HTMLElement, timing: SurfaceTiming): Animation[] {
  const surface = host.querySelector<HTMLElement>(
    ':scope > :is(.ruby-float-surface, ruby-modal-surface)',
  );
  const clip = surface?.querySelector<HTMLElement>(':scope > .ruby-float-clip');
  const body = clip?.firstElementChild;
  if (!surface || !clip || !(body instanceof HTMLElement)) {
    return [];
  }
  const [width, height] = restingSize(host);
  const growth = growSurface(trigger, surface, clip, body, timing);
  if (growth.length > 0) {
    // The portal waits for host animations on exit. Only animate the children.
    const previous = { width: host.style.width, height: host.style.height };
    Object.assign(host.style, { width: `${width}px`, height: `${height}px` });
    const release = () => {
      Object.assign(host.style, previous);
    };
    growth[0].addEventListener('finish', () => {
      if (growth[0].effect?.getComputedTiming().progress !== 0) {
        release();
        settleHeight(growth, host, surface, height, timing.duration);
      }
    });
    growth[0].addEventListener('cancel', release);
  }
  return growth;
}

// The content can change while the panel opens at its first size, such as a command menu filtered by
// the first keys. Ease the difference once that size is let go, and again if the content moved on.
// Its animations join `growth`, so whoever closes or destroys the panel stops them too.
function settleHeight(
  growth: Animation[],
  host: HTMLElement,
  surface: HTMLElement,
  from: number,
  duration: number,
): void {
  const difference = from - restingSize(host)[1];
  if (Math.abs(difference) < 1) {
    return;
  }
  // Measure both before animating either: the surface fills some hosts.
  const heights = [host, surface].map((element) => ({ element, to: restingSize(element)[1] }));
  const settling = heights.map(({ element, to }) =>
    element.animate([{ height: `${to + difference}px` }, { height: `${to}px` }], {
      duration,
      easing: RUBY_EASE.io,
    }),
  );
  growth.push(...settling);
  settling[0].addEventListener('finish', () => {
    settleHeight(growth, host, surface, heights[0].to, duration);
  });
}

// Anchor the content to the part of the final panel that overlaps the trigger.
// Outside the panel, the nearest edge stays visible. Fade only the edges still hiding text.
function revealAxis(start: number, size: number, extent: number, clipSize: number) {
  const hidden = Math.max(0, extent - size);
  const before = Math.min(hidden, Math.max(0, start));
  const fade = (amount: number) =>
    amount > 0
      ? `clamp(0px, (${clipSize}px - 100%) * ${amount / hidden}, ${RUBY_SCROLL_FADE}px)`
      : '0px';
  return { shift: -start, start: fade(before), end: fade(hidden - before) };
}

export function growSurface(
  trigger: Element,
  surface: HTMLElement,
  clip: HTMLElement,
  body: HTMLElement,
  timing: SurfaceTiming,
  frame = surface,
): Animation[] {
  const source = trigger.getBoundingClientRect();
  const target = frame.getBoundingClientRect();
  const [width, height] = restingSize(surface, target);
  if (Math.min(source.width, source.height, target.width, target.height) <= 0) {
    return [];
  }
  const sx = width / target.width;
  const sy = height / target.height;
  // Keep the antialiased rim inside the trigger at both ends of the motion.
  const inset = Math.min(1, source.width / 4, source.height / 4);
  const x = (source.left + inset - target.left) * sx;
  const y = (source.top + inset - target.top) * sy;
  const w = (source.width - 2 * inset) * sx;
  const h = (source.height - 2 * inset) * sy;
  const radius = Math.min(w / 2, h / 2, parseFloat(getComputedStyle(trigger).borderTopLeftRadius));
  const [bodyWidth] = restingSize(body);
  // Keep the content in its resting position even when a small trigger cannot fit
  // the panel's padding. Only the clip and the painted outline change size.
  const style = getComputedStyle(surface);
  const insetX = parseFloat(style.paddingLeft);
  const insetY = parseFloat(style.paddingTop);
  const padX = insetX + parseFloat(style.paddingRight);
  const tight = w < padX || h < insetY + parseFloat(style.paddingBottom);
  // What the panel still pads while it is small: how far the content moves in, and the width it keeps.
  const [dropX, dropY, keptX] = tight ? [insetX, insetY, 0] : [0, 0, padX];
  const [clipWidth, clipHeight] = restingSize(clip);
  const horizontal = revealAxis(x, w, width, clipWidth);
  const vertical = revealAxis(y, h, height, clipHeight);
  const bounds = { minWidth: '0px', maxWidth: 'none' };
  const windowStyle = {
    height: '100%',
    overflow: 'clip',
    maskImage: `${fadeGradient(true, '--grow-x')}, ${fadeGradient(false, '--grow-y')}`,
    maskComposite: 'intersect',
    '--grow-x-start': horizontal.start,
    '--grow-x-end': horizontal.end,
    '--grow-y-start': vertical.start,
    '--grow-y-end': vertical.end,
  };
  // Keep the panel and content offsets in the same layout pass as width and height.
  // Separate compositor transforms can move the glyphs even when their DOM rect is stable.
  const position = getComputedStyle(body).position;
  const content = {
    width: `${bodyWidth}px`,
    position: position === 'static' ? 'relative' : position,
  };
  // Right to left, a box narrower than its container starts at the right, and its offset counts from
  // there. The surface and the clip both start narrower, so take that distance back out.
  const slack = (el: Element, room: number) =>
    getComputedStyle(el).position === 'absolute' || style.direction !== 'rtl' ? 0 : room;
  const surfaceSlack = slack(surface, width - w);
  const bodySlack = slack(body, clipWidth - (w - keptX));
  const shiftX = horizontal.shift + dropX + bodySlack;
  const shiftY = vertical.shift + dropY;
  // Release the edge fades once less than a pixel of content is hidden.
  const reveal = 1 - 1 / Math.max(1, width, height);
  const paint = surface.querySelector(':scope > .ruby-shape');
  // Start the shadow while the fill is still hidden behind the trigger.
  const covered = inset / Math.max(width, height, w, h, inset);
  const fill = paint && frame === surface ? blendFill(trigger, paint, covered, timing) : [];
  const animations = [
    surface.animate(
      [
        {
          ...bounds,
          width: `${w}px`,
          height: `${h}px`,
          left: `${x - surfaceSlack}px`,
          top: `${y}px`,
          borderRadius: `${radius}px`,
          ...(tight && { padding: '0px' }),
        },
        {
          ...bounds,
          width: `${width}px`,
          height: `${height}px`,
          left: '0px',
          top: '0px',
        },
      ],
      timing,
    ),
    clip.animate([windowStyle, { ...windowStyle, offset: reveal }, {}], timing),
    body.animate(
      [
        { ...content, left: `${shiftX}px`, top: `${shiftY}px` },
        { ...content, left: '0px', top: '0px' },
      ],
      timing,
    ),
    body.animate([{ opacity: 0 }, { opacity: 1, offset: 0.85 }, { opacity: 1 }], timing),
    ...fill,
  ];
  const sideways = Math.abs(x + (w - width) / 2) > Math.abs(y + (h - height) / 2);
  blurOutline(paint, timing, sideways ? 'x' : 'y');
  behindTrigger(surface, trigger, animations[0], sx, sy);
  // Start every effect on the same frame, even if the first paint runs late.
  const start = performance.now();
  for (const animation of animations) {
    animation.startTime = start;
  }
  return animations;
}

// The portal lives above the trigger's stacking context. Leave the trigger's
// outline open in the stationary viewport so the real control keeps its hover,
// focus and pointer events while the panel passes behind it.
function behindTrigger(
  surface: HTMLElement,
  trigger: Element,
  motion: Animation,
  sx: number,
  sy: number,
): void {
  const viewport = surface.parentElement;
  if (!viewport) {
    return;
  }
  // A centered modal can cover its trigger even at rest. Its scrim already
  // separates the layers, so keep the entire panel visible over the trigger.
  // Navigation already paints the trigger row above its own viewport.
  if (viewport.matches('[data-ruby-modal-grow], .ruby-nav-viewport')) {
    return;
  }
  const layer = viewport.style;
  const previous = layer.clipPath;
  const style = getComputedStyle(trigger);
  const smooth = nonZeroOr(parseFloat(style.getPropertyValue('--smooth')), 0);
  const radius = parseFloat(style.borderTopLeftRadius);
  const room = Math.max(innerWidth * sx, innerHeight * sy);
  const outer = `M${-room} ${-room}H${room}V${room}H${-room}Z`;
  let tick = 0;
  const follow = () => {
    tick = requestAnimationFrame(follow);
    const source = trigger.getBoundingClientRect();
    const panel = surface.getBoundingClientRect();
    if (
      panel.top >= source.bottom ||
      panel.bottom <= source.top ||
      panel.left >= source.right ||
      panel.right <= source.left
    ) {
      layer.clipPath = previous;
      return;
    }
    const box = viewport.getBoundingClientRect();
    const x = (source.left - box.left) * sx;
    const y = (source.top - box.top) * sy;
    const right = x + source.width * sx;
    const bottom = y + source.height * sy;
    const hole = shapePath(
      {
        points: [
          [x, y],
          [right, y],
          [right, bottom],
          [x, bottom],
        ],
        radii: [radius, radius, radius, radius],
      },
      smooth,
    );
    layer.clipPath = `path(evenodd, "${outer}${hole}")`;
  };
  const release = () => {
    motion.removeEventListener('finish', release);
    motion.removeEventListener('cancel', release);
    cancelAnimationFrame(tick);
    layer.clipPath = previous;
  };
  motion.addEventListener('finish', release);
  motion.addEventListener('cancel', release);
  follow();
}

function blendFill(
  trigger: Element,
  paint: Element,
  covered: number,
  timing: SurfaceTiming,
): Animation[] {
  const shade = triggerShade(trigger);
  const fade = paint.animate(
    [{ opacity: 0 }, { opacity: 1, offset: covered }, { opacity: 1 }],
    timing,
  );
  if (shade === undefined) {
    return [fade];
  }
  return [
    fade,
    ...Array.from(paint.querySelectorAll('.s-top, .s-body, .s-bot'), (stop) =>
      stop.animate([{ stopColor: shade }, {}], timing),
    ),
  ];
}

// Quiet buttons tint the surface underneath. Flatten that tint so the trigger's
// icon cannot show through the panel as the two shapes separate.
let shadeProbe: CanvasRenderingContext2D | null = null;

export function triggerShade(trigger: Element): string | undefined {
  const face = trigger.querySelector(':scope > .ruby-shape .s-body');
  if (!face || !trigger.parentElement) {
    return undefined;
  }
  shadeProbe ??= trigger.ownerDocument
    .createElement('canvas')
    .getContext('2d', { willReadFrequently: true });
  if (!shadeProbe) {
    return undefined;
  }
  const backdrop = getComputedStyle(trigger.parentElement);
  shadeProbe.clearRect(0, 0, 1, 1);
  for (const color of [
    backdrop.getPropertyValue('--g0-top'),
    backdrop.getPropertyValue('--surface'),
    getComputedStyle(face).stopColor,
  ]) {
    if (color !== '') {
      shadeProbe.fillStyle = color;
      shadeProbe.fillRect(0, 0, 1, 1);
    }
  }
  const [r, g, b] = shadeProbe.getImageData(0, 0, 1, 1).data;
  return `rgb(${r} ${g} ${b})`;
}

// The outline moves. Blurring stationary glyphs makes their edges appear to shift.
function blurOutline(paint: Element | null, timing: SurfaceTiming, axis: 'x' | 'y'): void {
  if (!paint) {
    return;
  }
  const duration = timing.direction === 'reverse' ? timing.duration : timing.duration / 2;
  const blur = motionBlurFilter(paint.ownerDocument, duration, 1.2, axis);
  if (blur !== null) {
    const filter = `var(--s-drop) ${blur}`;
    paint.animate([{ filter }, { filter }], { duration });
  }
}
