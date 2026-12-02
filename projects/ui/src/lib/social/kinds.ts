/*
 * Types and geometry shared by the social components. Framework-free.
 */
import { ShapeGeometry, shapePath } from '../foundations/shape/geometry';
import { RuTimeInput } from '../data/relative-time';

/** One story: a photo or a video shown full height in the viewer. */
export interface RuStoryItem {
  readonly id: string;
  readonly src: string;
  /** Describes the photo or video for screen readers. */
  readonly alt: string;
  /** `video` plays the clip and uses its length; anything else is a photo. */
  readonly kind?: 'image' | 'video';
  /** How long a photo shows, in ms. Default 5000. Videos use their own length. */
  readonly duration?: number;
  readonly postedAt?: RuTimeInput;
}

/** A person with stories, as the rail and the viewer show them. */
export interface RuStoryUser {
  readonly id: string;
  readonly name: string;
  /** Avatar photo; without it the person gets initials. */
  readonly avatar?: string;
  readonly items: readonly RuStoryItem[];
  /** How many of `items`, from the start, the viewer has seen. */
  readonly seen?: number;
  /** Close friends: a green ring instead of the ruby one. */
  readonly close?: boolean;
}

/** Fired when the viewer shows a story for the first time. */
export interface RuStorySeen {
  readonly user: RuStoryUser;
  readonly item: RuStoryItem;
  /** Index of `item` in `user.items`. */
  readonly index: number;
}

const TAU = Math.PI * 2;

/**
 * The arcs of a story ring: `count` segments around a circle of radius `r` centred at `c`,
 * starting at the top and running clockwise, with `gap` px of clear space between them. The gap
 * accounts for the round caps of a `stroke` px line. One segment is a full circle.
 */
export function ringArcs(count: number, c: number, r: number, stroke: number, gap: number): string[] {
  const n = Math.max(1, Math.round(count));
  if (n === 1) return [`M${c} ${c - r}A${r} ${r} 0 1 1 ${c} ${c + r}A${r} ${r} 0 1 1 ${c} ${c - r}`];
  // The caps reach stroke/2 past each end, so the drawn arc stops a cap short on each side.
  const cut = Math.min(TAU / n / 2.5, (gap + stroke) / r);
  const span = TAU / n;
  const at = (a: number) => [c + r * Math.sin(a), c - r * Math.cos(a)].map((v) => +v.toFixed(3)).join(' ');
  return Array.from({ length: n }, (_, i) => {
    const a0 = i * span + cut / 2;
    const a1 = (i + 1) * span - cut / 2;
    return `M${at(a0)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${at(a1)}`;
  });
}

/** A G2 rounded rectangle at (x, y) as a CSS `path()` clip, for a box that grows out of another. */
export function boxClip(x: number, y: number, w: number, h: number, r: number, smooth: number): string {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  const g: ShapeGeometry = {
    points: [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    radii: [radius, radius, radius, radius],
  };
  return `path('${shapePath(g, smooth)}')`;
}
