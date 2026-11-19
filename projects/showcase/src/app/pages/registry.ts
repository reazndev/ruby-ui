import { Type } from '@angular/core';

export interface ShowcasePage {
  /** URL path, kebab-case, unique. */
  path: string;
  title: string;
  /** Sidebar group, one of PAGE_GROUPS. */
  group: (typeof PAGE_GROUPS)[number];
  load: () => Promise<Type<unknown>>;
}

/** Sidebar order. Groups follow docs/components-v1.md. */
export const PAGE_GROUPS = [
  'Foundations',
  'Icons',
  'Actions',
  'Form controls',
  'Pickers',
  'Overlays',
  'Navigation',
  'Disclosure and lists',
  'Data display',
  'Layout',
  'Feedback',
  'Dot matrix',
  'Pixel effects',
  'Media',
  'AI',
  'Effects',
  'Patterns',
] as const;

/**
 * Every showcase page. Each page lives in its own folder under pages/ and exports one standalone
 * component. Add one line per page; re-read this file right before editing it, other agents
 * append here too.
 */
export const PAGES: ShowcasePage[] = [
  { path: 'motion', title: 'Motion', group: 'Foundations', load: () => import('./motion/motion-page').then((m) => m.MotionPage) },
];
